"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, Trophy, Menu, User, X, RefreshCw } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import DemoMatchDetails from "@/components/DemoMatchDetails";
import LiveScore from "@/components/LiveScore";
import Scoreboard from "@/components/Scoreboard";
import CommentaryFeed from "@/components/CommentaryFeed";
import FanChat from "@/components/FanChat";
import PredictionsWidget from "@/components/PredictionsWidget";
import type { Innings, Match } from "@/types";
import { requestJson } from "@/lib/api";
import { DEMO_RESULTS } from "@/lib/demoMatches";

const LIVE_MATCH_REFRESH_INTERVAL = 3 * 60 * 1000;

export default function Home() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [activeMatch, setActiveMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [matchesError, setMatchesError] = useState("");
  const [reloadMatches, setReloadMatches] = useState(0);
  const [liveFeedConfigured, setLiveFeedConfigured] = useState<boolean | null>(null);
  const [refreshingMatches, setRefreshingMatches] = useState(false);
  const [showDemoResults, setShowDemoResults] = useState(false);
  const [selectedDemoResultId, setSelectedDemoResultId] = useState<string | null>(null);
  const hasLoadedMatches = useRef(false);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated && !isLoading) {
      router.replace("/auth/login");
      return;
    }
    let active = true;
    setLoading(!hasLoadedMatches.current);
    if (hasLoadedMatches.current) setRefreshingMatches(true);
    setMatchesError("");
    requestJson<{ success: boolean; data: Match[]; liveFeedConfigured?: boolean }>("/api/matches?status=in_progress")
      .then((result) => {
        if (!active) return;
        const liveMatches = result.data || [];
        setMatches(liveMatches);
        setLiveFeedConfigured(result.liveFeedConfigured ?? liveMatches.length > 0);
        setActiveMatch((current) =>
          current && liveMatches.some((match) => match.id === current.id)
            ? liveMatches.find((match) => match.id === current.id) || null
            : liveMatches[0] || null
        );
      })
      .catch((error) => {
        if (active) setMatchesError(error instanceof Error ? error.message : "Unable to load live matches");
      })
      .finally(() => {
        if (active) {
          hasLoadedMatches.current = true;
          setLoading(false);
          setRefreshingMatches(false);
        }
      });
    return () => { active = false; };
  }, [isAuthenticated, isLoading, reloadMatches, router]);

  useEffect(() => {
    if (!isAuthenticated || !liveFeedConfigured) return;
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setReloadMatches((current) => current + 1);
      }
    }, LIVE_MATCH_REFRESH_INTERVAL);
    return () => window.clearInterval(interval);
  }, [isAuthenticated, liveFeedConfigured]);

  async function handleSignOut() {
    try {
      await logout();
    } catch (error) {
      console.error("Sign-out request failed:", error);
    } finally {
      router.replace("/auth/login");
    }
  }

  function refreshMatches() {
    setShowDemoResults(true);
    setRefreshingMatches(true);
    setReloadMatches((current) => current + 1);
  }

  const updateActiveScorecard = useCallback((scorecard: Innings) => {
    setActiveMatch((current) => current ? { ...current, scorecard } : current);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-cricket-light flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-cricket-green border-t-transparent rounded-full animate-spin"></div>
          <p className="text-cricket-dark font-medium text-sm tracking-wide uppercase">
            Loading match action...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cricket-light">
      {/* Mobile Header */}
      <header className="bg-white border-b border-gray-200 fixed top-0 z-50 w-full md:hidden">
        <div className="px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="text-gray-600 hover:text-cricket-green"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-cricket-green rounded-lg flex items-center justify-center">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-bold text-cricket-dark tracking-tight">Krikbuzz Live</h1>
          </div>
          <div className="flex items-center gap-2">
            {user ? (
              <button
                onClick={handleSignOut}
                className="text-xs font-medium text-red-600 hover:text-red-500"
              >
                Sign Out
              </button>
            ) : (
              <button
                onClick={() => router.push("/auth/login")}
                className="text-xs font-medium text-cricket-green hover:text-cricket-dark"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Desktop Header */}
      <header className="hidden md:block bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => router.push("/")}>
              <div className="w-8 h-8 bg-cricket-green rounded-lg flex items-center justify-center">
                <Trophy className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-cricket-dark tracking-tight">Krikbuzz Live</h1>
                <p className="text-xs text-gray-500 font-medium">Live Cricket Match Centre</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="hidden lg:inline text-sm font-medium text-gray-500">Live cricket, together</span>
              {user ? (
                <>
                  <button
                    onClick={() => router.push("/profile")}
                    className="cricket-button-secondary"
                  >
                    <User className="w-4 h-4 mr-2" />
                    {user.name}
                  </button>
                  <button onClick={handleSignOut} className="cricket-button-secondary">
                    Sign Out
                  </button>
                </>
              ) : (
                <button
                  onClick={() => router.push("/auth/login")}
                  className="cricket-button"
                >
                  <User className="w-4 h-4 mr-2" />
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-white/90 backdrop-blur-sm">
          <div className="absolute top-0 right-0 p-4">
            <button onClick={() => setMobileMenuOpen(false)} className="text-gray-600 hover:text-cricket-green">
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="p-8 space-y-6">
            <button
              onClick={() => { setMobileMenuOpen(false); router.push("/profile"); }}
              className="w-full text-left py-3 text-lg font-semibold text-gray-800"
            >
              My Profile
            </button>
            {user ? (
              <button
                onClick={() => { setMobileMenuOpen(false); void handleSignOut(); }}
                className="w-full text-left py-3 text-lg font-semibold text-red-600"
              >
                Sign Out
              </button>
            ) : (
              <button
                onClick={() => { setMobileMenuOpen(false); router.push("/auth/login"); }}
                className="w-full text-left py-3 text-lg font-semibold text-cricket-green"
              >
                Sign In
              </button>
            )}
            <div className="pt-4 border-t border-gray-100">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Live Matches</h3>
              {matches.length > 0 ? (
                matches.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => { setMobileMenuOpen(false); setActiveMatch(m); }}
                    className="w-full text-left py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    {m.team1} vs {m.team2} - {m.status}
                  </button>
                ))
              ) : (
                <p className="text-sm text-gray-500">No live matches</p>
              )}
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 md:pt-6 pb-12">
        {/* Match selector / ticker */}
        <div className="mb-6 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-gray-50 px-4 py-2 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
              Live Matches
            </h2>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Activity className="w-3 h-3" />
              <span>{liveFeedConfigured ? "Refreshes every 3 minutes" : "Live feed not connected"}</span>
            </div>
          </div>
          <div className="overflow-x-auto px-4 py-3 space-x-3">
            {matches.length > 0 ? (
              matches.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setActiveMatch(m)}
                  className={`inline-flex items-center gap-3 px-5 py-2.5 rounded-full border font-medium text-sm transition-all ${
                    activeMatch?.id === m.id
                      ? "bg-cricket-green border-cricket-green text-white shadow-md"
                      : "bg-white border-gray-200 text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <div className="text-left">
                    <div className="font-bold">{m.team1} vs {m.team2}</div>
                    <div className="text-xs text-gray-500">{m.venue}</div>
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-wider">
                    {m.status === "in_progress" ? "LIVE" : "UPCOMING"}
                  </span>
                </button>
              ))
            ) : (
              <div className="flex w-full items-center justify-between gap-4 py-4 text-sm">
                <p className={matchesError ? "text-red-700" : "text-gray-500"}>
                  {matchesError || (liveFeedConfigured === false
                    ? "Connect a CricketData API key in server/.env to load genuine live matches."
                    : "No live matches at the moment. Check back soon!")}
                </p>
                {(matchesError || liveFeedConfigured === false) && (
                  <button
                    type="button"
                    onClick={refreshMatches}
                    disabled={refreshingMatches}
                    className="inline-flex shrink-0 items-center gap-2 font-semibold text-cricket-green hover:underline disabled:cursor-wait disabled:opacity-60"
                  >
                    {refreshingMatches && <RefreshCw className="h-4 w-4 animate-spin" />}
                    {refreshingMatches ? "Refreshing..." : "Try again"}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {showDemoResults && liveFeedConfigured === false && matches.length === 0 && (
          <section aria-live="polite" className="mb-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-cricket-dark">Completed matches</h2>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                Historical demo scores · Not live
              </span>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {DEMO_RESULTS.map((result) => (
                <article key={result.id} className="cricket-card p-5">
                  <button
                    type="button"
                    aria-expanded={selectedDemoResultId === result.id}
                    aria-controls={`demo-match-details-${result.id}`}
                    onClick={() => setSelectedDemoResultId((current) => current === result.id ? null : result.id)}
                    className="w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cricket-green focus-visible:ring-offset-2"
                  >
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-cricket-green">{result.competition}</p>
                        <p className="mt-1 text-xs text-gray-500">{result.date} · {result.venue}</p>
                      </div>
                      <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-bold uppercase text-gray-600">
                        Demo
                      </span>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-semibold text-gray-800">{result.team1}</span>
                        <span className="shrink-0 font-bold text-cricket-dark">{result.score1}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-semibold text-gray-800">{result.team2}</span>
                        <span className="shrink-0 font-bold text-cricket-dark">{result.score2}</span>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-100 pt-3">
                      <span className="text-sm font-semibold text-cricket-green">{result.result}</span>
                      <span className="shrink-0 text-xs font-semibold text-cricket-green">
                        {selectedDemoResultId === result.id ? "Hide scorecard" : "View full scorecard"}
                      </span>
                    </div>
                  </button>
                </article>
              ))}
            </div>
            {DEMO_RESULTS.map((result) => (
              <div
                key={`details-${result.id}`}
                id={`demo-match-details-${result.id}`}
                hidden={selectedDemoResultId !== result.id}
              >
                {selectedDemoResultId === result.id && <DemoMatchDetails match={result} />}
              </div>
            ))}
            <p className="mt-2 text-xs text-gray-500">
              These completed-score examples are historical previews. Connect the CricketData API key for current match data.
            </p>
          </section>
        )}

        {matchesError && matches.length > 0 && (
          <div role="alert" className="mb-4 flex items-center justify-between gap-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span>{matchesError}</span>
            <button type="button" onClick={() => setReloadMatches((current) => current + 1)} className="shrink-0 font-semibold hover:underline">
              Retry
            </button>
          </div>
        )}

        {activeMatch && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Left column: Live score and scoreboard */}
            <div className="lg:col-span-2 space-y-6">
              <LiveScore match={activeMatch} onScorecardChange={updateActiveScorecard} />
              <Scoreboard match={activeMatch} />
            </div>

            {/* Right column: Commentary and chat */}
            <div className="lg:col-span-2 space-y-6">
              <CommentaryFeed matchId={activeMatch.id} />
              <FanChat matchId={activeMatch.id} matchTitle={`${activeMatch.team1} vs ${activeMatch.team2}`} />
              <PredictionsWidget matchId={activeMatch.id} match={activeMatch} />
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-auto py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs text-gray-400">
            Krikbuzz Live &bull; Live scores refresh every three minutes when connected &bull;
            Built for cricket fans
          </p>
        </div>
      </footer>
    </div>
  );
}

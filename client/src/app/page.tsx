"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Trophy, Heart, Clock, Menu, User, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import LiveScore from "@/components/LiveScore";
import Scoreboard from "@/components/Scoreboard";
import CommentaryFeed from "@/components/CommentaryFeed";
import FanChat from "@/components/FanChat";
import PredictionsWidget from "@/components/PredictionsWidget";
import type { Match } from "@/types";
import { API_URL } from "@/lib/api";

export default function Home() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [activeMatch, setActiveMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated && !isLoading) {
      router.push("/auth/login");
      return;
    }
    fetch(`${API_URL}/api/matches?status=in_progress`)
      .then((r) => r.json())
      .then((data) => {
        setMatches(data.data || []);
        if (data.data && data.data.length > 0) {
          setActiveMatch(data.data[0]);
        }
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [isAuthenticated, isLoading, router]);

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
                onClick={logout}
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
              <div className="hidden lg:flex items-center gap-2 px-4 py-1.5 bg-gray-50 rounded-full border border-gray-200">
                <Heart className="w-4 h-4 text-cricket-green fill-current" />
                <span className="text-sm font-semibold text-cricket-dark">India Watching</span>
              </div>
              {user ? (
                <>
                  <button
                    onClick={() => router.push("/profile")}
                    className="cricket-button-secondary"
                  >
                    <User className="w-4 h-4 mr-2" />
                    {user.name}
                  </button>
                  <button onClick={logout} className="cricket-button-secondary">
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
                onClick={() => { setMobileMenuOpen(false); logout(); }}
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
              <Clock className="w-3 h-3" />
              <span id="live-clock">--:--</span>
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
              <div className="text-center py-4 text-gray-500 text-sm">
                No live matches at the moment. Check back soon!
              </div>
            )}
          </div>
        </div>

        {activeMatch && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Left column: Live score and scoreboard */}
            <div className="lg:col-span-2 space-y-6">
              <LiveScore match={activeMatch} />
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
            Krikbuzz Live &bull; Scores update in under a second &bull;
            Built for cricket fans
          </p>
        </div>
      </footer>
    </div>
  );
}

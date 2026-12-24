"use client";

import { useEffect, useState } from "react";
import io from "socket.io-client";
import { Activity } from "lucide-react";
import type { Innings, Match } from "@/types";
import { SOCKET_URL, requestJson } from "@/lib/api";

interface LiveScoreProps {
  match: Match;
  onScorecardChange: (scorecard: Innings) => void;
}

interface LiveScoreData {
  matchId: string;
  status: Match["status"];
  team1: string;
  team2: string;
  currentInnings: Match["currentInnings"];
  scorecard: Innings | null;
}

export default function LiveScore({ match, onScorecardChange }: LiveScoreProps) {
  const [score, setScore] = useState<LiveScoreData | null>(null);
  const [scoreError, setScoreError] = useState("");

  useEffect(() => {
    let active = true;
    requestJson<{ success: boolean; data: LiveScoreData | null }>(`/api/matches/${match.id}/score`)
      .then((result) => {
        if (active) {
          setScore(result.data);
          if (result.data?.scorecard) onScorecardChange(result.data.scorecard);
          setScoreError("");
        }
      })
      .catch((error) => {
        if (active) setScoreError(error instanceof Error ? error.message : "Unable to load the live score");
      });

    const socket = io(`${SOCKET_URL}/match`, {
      transports: ["websocket", "polling"],
      withCredentials: true,
    });
    const applyScore = (result: LiveScoreData | null) => {
      if (!active || !result) return;
      setScore(result);
      if (result.scorecard) onScorecardChange(result.scorecard);
      setScoreError("");
    };
    socket.on("connect", () => {
      socket.emit("join_match", match.id);
      socket.emit("request_score", match.id);
    });
    socket.on("match_state", (state: Match | null) => {
      if (state) applyScore({
        matchId: state.id,
        status: state.status,
        team1: state.team1,
        team2: state.team2,
        currentInnings: state.currentInnings,
        scorecard: state.scorecard,
      });
    });
    socket.on("live_update", applyScore);
    socket.on("score_update", applyScore);

    return () => {
      active = false;
      socket.emit("leave_match", match.id);
      socket.disconnect();
    };
  }, [match.id, onScorecardChange]);

  const scorecard = match.scorecard ?? score?.scorecard;
  const striker = scorecard?.batsmen?.[0];
  const nonStriker = scorecard?.batsmen?.[1];
  const oversCompleted = scorecard ? scorecard.overs + scorecard.balls / 6 : 0;
  const runRate = scorecard && oversCompleted > 0 ? scorecard.score / oversCompleted : 0;

  return (
    <div className="cricket-card">
      <div className="border-b border-gray-100 px-5 py-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Live score</p>
            <h2 className="text-lg font-bold text-cricket-dark">{match.team1} vs {match.team2}</h2>
            <p className="text-xs text-gray-400">{match.venue}</p>
          </div>
          <div className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${match.status === "in_progress" ? "animate-pulse bg-red-100 text-red-600" : "bg-gray-100 text-gray-600"}`}>
            {match.status === "in_progress" ? "Live" : match.status.replace(/_/g, " ")}
          </div>
        </div>
      </div>

      <div className="px-5 py-4">
        {!scorecard ? (
          <div className="flex h-48 flex-col items-center justify-center text-gray-400">
            <Activity className="mb-2 h-8 w-8 animate-pulse opacity-50" />
            <p className="text-sm">{scoreError || "No live score available yet"}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {scorecard.batsmen?.length ? (
              [striker, nonStriker].map((batsman, index) => (
                <div key={batsman?.name || index} className="rounded-xl bg-gray-50 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase text-gray-500">{batsman?.name || "Yet to bat"}</span>
                    {batsman?.status === "not_out" && <span className="text-xs font-semibold text-cricket-green">NOT OUT</span>}
                  </div>
                  <div className="text-2xl font-bold text-cricket-dark">{batsman?.runs ?? "—"}</div>
                  <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                    <span>{batsman?.ballsFaced ?? "—"} balls</span>
                    <span className="text-cricket-green">• {batsman?.fours ?? "—"} fours · {batsman?.sixes ?? "—"} sixes</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500 md:col-span-2">
                Batter-by-batter details aren’t available from this live-score feed.
              </div>
            )}

            <div className="rounded-xl border border-gray-200 bg-white p-4 md:col-span-2">
              <div className="mb-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">Team score</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-cricket-dark">{scorecard.score}</span>
                    <span className="text-xl font-bold text-cricket-dark">/{scorecard.wickets}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold uppercase text-gray-500">Overs</p>
                  <div className="text-2xl font-bold text-cricket-dark">{scorecard.overs}.{scorecard.balls}</div>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Run rate: {runRate.toFixed(2)}</span>
                <span className="flex items-center gap-2">
                  <span className="text-cricket-green">Wides: {scorecard.extras?.wides ?? "—"}</span>
                  <span className="text-cricket-dark">No-balls: {scorecard.extras?.noBalls ?? "—"}</span>
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

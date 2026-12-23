"use client";

import { useEffect, useState } from "react";
import { Trophy, CircleDot, ArrowUp, ArrowDown, Activity } from "lucide-react";
import type { Match } from "@/types";
import { API_URL } from "@/lib/api";

interface LiveScoreProps {
  match: Match;
}

export default function LiveScore({ match }: LiveScoreProps) {
  const [score, setScore] = useState<any>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const fetchScore = async () => {
      try {
        setIsUpdating(true);
        const res = await fetch(
          `${API_URL}/api/matches/${match.id}/score`
        );
        const data = await res.json();
        if (data.success && data.data) {
          setScore(data.data);
        }
      } catch (err) {
        console.error("Failed to fetch live score:", err);
      } finally {
        setIsUpdating(false);
      }
    };

    fetchScore();
    const interval = setInterval(fetchScore, 1000);
    return () => clearInterval(interval);
  }, [match.id]);

  const scorecard = score?.scorecard || match.scorecard;

  return (
    <div className="cricket-card">
      <div className="px-5 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Live Score
            </p>
            <h2 className="text-lg font-bold text-cricket-dark">{match.team1} vs {match.team2}</h2>
            <p className="text-xs text-gray-400">{match.venue}</p>
          </div>
          <div className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
            match.status === "in_progress"
              ? "bg-red-100 text-red-600 animate-pulse"
              : "bg-gray-100 text-gray-600"
          }`}>
            {match.status === "in_progress" ? "LIVE" : match.status.replace(/_/g, " ")}
          </div>
        </div>
      </div>

      <div className="px-5 py-4">
        {!scorecard ? (
          <div className="h-48 flex flex-col items-center justify-center text-gray-400">
            <Activity className="w-8 h-8 mb-2 opacity-50 animate-pulse" />
            <p className="text-sm">No live score available</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-gray-500 uppercase">
                  {scorecard.batsmen?.[0]?.name || "Batsman 1"}
                </span>
                <span className="text-xs font-semibold text-gray-700">
                  {scorecard.batsmen?.[0]?.status === "out" ? "*" : ""}
                </span>
              </div>
              <div className="text-2xl font-bold text-cricket-dark">{scorecard.batsmen?.[0]?.runs || 0}</div>
              <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                <span>{scorecard.batsmen?.[0]?.ballsFaced || 0} balls</span>
                <span className="text-cricket-green">• {scorecard.batsmen?.[0]?.fours || 0}4 {scorecard.batsmen?.[0]?.sixes || 0}6</span>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-gray-500 uppercase">
                  {scorecard.batsmen?.[1]?.name || "Batsman 2"}
                </span>
                <span className="text-xs font-semibold text-gray-700">
                  {scorecard.batsmen?.[1]?.status === "out" ? "*" : ""}
                </span>
              </div>
              <div className="text-2xl font-bold text-cricket-dark">{scorecard.batsmen?.[1]?.runs || 0}</div>
              <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                <span>{scorecard.batsmen?.[1]?.ballsFaced || 0} balls</span>
                <span className="text-cricket-green">• {scorecard.batsmen?.[1]?.fours || 0}4 {scorecard.batsmen?.[1]?.sixes || 0}6</span>
              </div>
            </div>

            <div className="md:col-span-2 bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase">Team Score</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-cricket-dark">{scorecard.score}</span>
                    <span className="text-xl font-bold text-cricket-dark">/{scorecard.wickets}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-gray-500 uppercase">Overs</p>
                  <div className="text-2xl font-bold text-cricket-dark">
                    {scorecard.overs}.{scorecard.balls}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>
                  <Activity className="w-3 h-3 mr-1 fill-current" />
                  RR: {((scorecard.score / (scorecard.overs + scorecard.balls / 6)) || 0).toFixed(2)}
                </span>
                <span className="flex items-center gap-1">
                  <span className="text-cricket-green">W: {scorecard.extras?.wides || 0}</span>
                  <span className="text-gray-400">•</span>
                  <span className="text-cricket-dark">NB: {scorecard.extras?.noBalls || 0}</span>
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

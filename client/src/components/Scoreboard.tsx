"use client";

import { Trophy } from "lucide-react";
import type { Batsman, Bowler, Match } from "@/types";

interface ScoreboardProps {
  match: Match;
}

export default function Scoreboard({ match }: ScoreboardProps) {
  const scorecard = match.scorecard;

  return (
    <div className="cricket-card">
      <div className="px-5 py-4 border-b border-gray-100">
        <h2 className="text-lg font-bold text-cricket-dark flex items-center gap-2">
          <Trophy className="w-5 h-5 text-cricket-green" />
          Scorecard
        </h2>
      </div>

      <div className="px-5 py-4">
        {!scorecard ? (
          <div className="h-48 flex flex-col items-center justify-center text-gray-400">
            <p className="text-sm">Scorecard not available</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Batting summary */}
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Batting
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="pb-2 text-gray-500 font-medium">Batsman</th>
                      <th className="pb-2 text-gray-500 font-medium text-right">R</th>
                      <th className="pb-2 text-gray-500 font-medium text-right">B</th>
                      <th className="pb-2 text-gray-500 font-medium text-right">4s</th>
                      <th className="pb-2 text-gray-500 font-medium text-right">6s</th>
                      <th className="pb-2 text-gray-500 font-medium text-right">SR</th>
                      <th className="pb-2 text-gray-500 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scorecard.batsmen?.length ? scorecard.batsmen.map((b: Batsman, i: number) => (
                      <tr
                        key={i}
                        className={`border-b border-gray-100 ${
                          b.status === "not_out" ? "bg-cricket-light/50" : ""
                        }`}
                      >
                        <td className="py-2 font-medium text-cricket-dark">
                          {b.name}
                        </td>
                        <td className="py-2 text-right font-bold">{b.runs}</td>
                        <td className="py-2 text-right">{b.ballsFaced}</td>
                        <td className="py-2 text-right">{b.fours}</td>
                        <td className="py-2 text-right">{b.sixes}</td>
                        <td className="py-2 text-right">{b.strikeRate.toFixed(2)}</td>
                        <td className="py-2 text-right">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            b.status === "not_out"
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-700"
                          }`}>
                            {b.status === "not_out" ? "Not Out" : "Out"}
                          </span>
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan={7} className="py-3 text-center text-sm text-gray-500">Detailed batting data isn’t available from this feed.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bowling summary */}
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Bowling
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="pb-2 text-gray-500 font-medium">Bowler</th>
                      <th className="pb-2 text-gray-500 font-medium text-right">O</th>
                      <th className="pb-2 text-gray-500 font-medium text-right">M</th>
                      <th className="pb-2 text-gray-500 font-medium text-right">R</th>
                      <th className="pb-2 text-gray-500 font-medium text-right">W</th>
                      <th className="pb-2 text-gray-500 font-medium text-right">Econ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scorecard.bowlers?.length ? scorecard.bowlers.map((bowler: Bowler, i: number) => (
                      <tr key={i} className="border-b border-gray-100">
                        <td className="py-2 font-medium text-cricket-dark">
                          {bowler.name}
                        </td>
                        <td className="py-2 text-right">{bowler.overs}</td>
                        <td className="py-2 text-right">{bowler.maidens}</td>
                        <td className="py-2 text-right">{bowler.runsConceded}</td>
                        <td className="py-2 text-right font-bold">{bowler.wickets}</td>
                        <td className="py-2 text-right">{bowler.economy.toFixed(2)}</td>
                      </tr>
                    )) : (
                      <tr><td colSpan={6} className="py-3 text-center text-sm text-gray-500">Detailed bowling data isn’t available from this feed.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Extras */}
            <div className="bg-gray-50 rounded-lg p-3">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Extras
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                <div className="text-center">
                  <div className="text-xs font-bold text-cricket-dark">
                    {scorecard.extras?.wides ?? "—"}
                  </div>
                  <div className="text-[10px] text-gray-500 uppercase">Wides</div>
                </div>
                <div className="text-center">
                  <div className="text-xs font-bold text-cricket-dark">
                    {scorecard.extras?.noBalls ?? "—"}
                  </div>
                  <div className="text-[10px] text-gray-500 uppercase">No Balls</div>
                </div>
                <div className="text-center">
                  <div className="text-xs font-bold text-cricket-dark">
                    {scorecard.extras?.byes ?? "—"}
                  </div>
                  <div className="text-[10px] text-gray-500 uppercase">Byes</div>
                </div>
                <div className="text-center">
                  <div className="text-xs font-bold text-cricket-dark">
                    {scorecard.extras?.legByes ?? "—"}
                  </div>
                  <div className="text-[10px] text-gray-500 uppercase">Leg Byes</div>
                </div>
                <div className="text-center">
                  <div className="text-xs font-bold text-cricket-dark">
                    {scorecard.extras?.penaltyRuns ?? "—"}
                  </div>
                  <div className="text-[10px] text-gray-500 uppercase">Penalty</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

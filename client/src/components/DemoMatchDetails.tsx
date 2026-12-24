import { Trophy } from "lucide-react";
import type { DemoInnings, DemoMatch } from "@/lib/demoMatches";

function InningsScorecard({ innings, number }: { innings: DemoInnings; number: number }) {
  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-50 px-4 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{number === 1 ? "1st innings" : "2nd innings"}</p>
          <h4 className="font-bold text-cricket-dark">{innings.team}</h4>
        </div>
        <div className="text-right">
          <p className="text-xl font-extrabold text-cricket-dark">{innings.score}/{innings.wickets}</p>
          <p className="text-xs text-gray-500">{innings.overs} overs · RR {innings.runRate}</p>
        </div>
      </div>

      <div className="space-y-5 p-4">
        <div>
          <h5 className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">Batting</h5>
          <div className="overflow-x-auto">
            <table className="min-w-[620px] w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="py-2 pr-3 font-medium">Batter</th>
                  <th className="py-2 pr-3 font-medium">Dismissal</th>
                  <th className="py-2 px-2 text-right font-medium">R</th>
                  <th className="py-2 px-2 text-right font-medium">B</th>
                  <th className="py-2 px-2 text-right font-medium">4s</th>
                  <th className="py-2 px-2 text-right font-medium">6s</th>
                  <th className="py-2 pl-2 text-right font-medium">SR</th>
                </tr>
              </thead>
              <tbody>
                {innings.batting.map((batter) => (
                  <tr key={batter.name} className="border-b border-gray-100 last:border-0">
                    <td className="py-2 pr-3 font-semibold text-gray-800">{batter.name}</td>
                    <td className="py-2 pr-3 text-gray-500">{batter.dismissal}</td>
                    <td className="py-2 px-2 text-right font-bold text-cricket-dark">{batter.runs ?? "—"}</td>
                    <td className="py-2 px-2 text-right text-gray-600">{batter.balls ?? "—"}</td>
                    <td className="py-2 px-2 text-right text-gray-600">{batter.fours ?? "—"}</td>
                    <td className="py-2 px-2 text-right text-gray-600">{batter.sixes ?? "—"}</td>
                    <td className="py-2 pl-2 text-right text-gray-600">{batter.strikeRate ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-gray-500">Extras: {innings.extras}</p>
        </div>

        <div>
          <h5 className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">{innings.bowlingTeam} bowling</h5>
          <div className="overflow-x-auto">
            <table className="min-w-[460px] w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="py-2 pr-3 font-medium">Bowler</th>
                  <th className="py-2 px-2 text-right font-medium">O</th>
                  <th className="py-2 px-2 text-right font-medium">M</th>
                  <th className="py-2 px-2 text-right font-medium">R</th>
                  <th className="py-2 px-2 text-right font-medium">W</th>
                  <th className="py-2 pl-2 text-right font-medium">Econ</th>
                </tr>
              </thead>
              <tbody>
                {innings.bowling.map((bowler) => (
                  <tr key={bowler.name} className="border-b border-gray-100 last:border-0">
                    <td className="py-2 pr-3 font-semibold text-gray-800">{bowler.name}</td>
                    <td className="py-2 px-2 text-right text-gray-600">{bowler.overs}</td>
                    <td className="py-2 px-2 text-right text-gray-600">{bowler.maidens}</td>
                    <td className="py-2 px-2 text-right text-gray-600">{bowler.runs}</td>
                    <td className="py-2 px-2 text-right font-bold text-cricket-dark">{bowler.wickets}</td>
                    <td className="py-2 pl-2 text-right text-gray-600">{bowler.economy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h5 className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">Fall of wickets</h5>
          <div className="flex flex-wrap gap-2">
            {innings.fallOfWickets.map((wicket) => (
              <span key={wicket} className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] text-gray-600">{wicket}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function DemoMatchDetails({ match }: { match: DemoMatch }) {
  return (
    <section aria-labelledby={`demo-match-title-${match.id}`} className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-cricket-green">{match.competition} · {match.format}</p>
          <h3 id={`demo-match-title-${match.id}`} className="mt-1 text-xl font-bold text-cricket-dark">{match.team1} vs {match.team2}</h3>
          <p className="mt-1 text-sm text-gray-600">{match.date} · {match.venue}</p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-semibold text-cricket-green shadow-sm">
          <Trophy className="h-4 w-4" />
          Player of the match: {match.playerOfTheMatch}
        </div>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Toss</p>
          <p className="mt-1 text-sm font-medium text-gray-800">{match.toss}</p>
        </div>
        <div className="rounded-xl bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Result</p>
          <p className="mt-1 text-sm font-semibold text-cricket-green">{match.result}</p>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {match.innings.map((innings, index) => (
          <InningsScorecard key={`${match.id}-${innings.team}`} innings={innings} number={index + 1} />
        ))}
      </div>
      <p className="mt-4 text-xs text-gray-500">
        Historical scorecard shown for UI preview. Connect the live-score provider for current matches.
      </p>
    </section>
  );
}

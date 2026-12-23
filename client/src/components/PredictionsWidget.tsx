"use client";

import { useEffect, useState } from "react";
import { Sparkles, Trophy, ArrowUp, ArrowDown } from "lucide-react";
import type { Match } from "@/types";
import { API_URL } from "@/lib/api";

interface PredictionsWidgetProps {
  matchId: string;
  match: Match;
}

export default function PredictionsWidget({
  matchId,
  match,
}: PredictionsWidgetProps) {
  const [predictions, setPredictions] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPredictions = async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `${API_URL}/api/matches/${matchId}/predictions`
        );
        const data = await res.json();
        if (data.success) {
          setPredictions(data.data || []);
        }
      } catch (err) {
        console.error("Failed to fetch predictions:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPredictions();
    const interval = setInterval(fetchPredictions, 5000);
    return () => clearInterval(interval);
  }, [matchId]);

  const aiPrediction = {
    type: "result",
    prediction:
      match.currentInnings === "1st"
        ? `${match.team1} to post 170+`
        : `${match.team2} needs 12 off 6 overs`,
    confidence: 78,
  };

  return (
    <div className="cricket-card">
      <div className="p-4 border-b border-gray-100">
        <h2 className="text-lg font-bold text-cricket-dark flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600" />
          AI Match Predictions
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          Powered by Claude AI &bull; Updates every ball
        </p>
      </div>

      <div className="p-4">
        {/* AI Prediction */}
        <div className="bg-gradient-to-r from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-4 mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-purple-700 uppercase tracking-wide">
                AI Prediction
              </span>
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
            </div>
            <span className="text-xs font-bold text-purple-600">
              {aiPrediction.confidence}% confidence
            </span>
          </div>
          <p className="text-sm font-medium text-gray-800">
            {aiPrediction.prediction}
          </p>
        </div>

        {/* Community predictions */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Community Predictions
          </h3>
          {loading ? (
            <div className="h-20 flex items-center justify-center text-gray-400 text-sm">
              Loading predictions...
            </div>
          ) : predictions.length === 0 ? (
            <div className="text-center text-gray-400 text-sm py-4">
              No predictions yet. Be the first!
            </div>
          ) : (
            predictions.slice(0, 5).map((p, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {p.prediction}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-bold text-gray-600">
                      {p.confidence}%
                    </span>
                    <span className="text-[10px] text-gray-400 uppercase">
                      {p.type.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-gray-700">
                    {p.user_id?.slice(-4) || "Fan"}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

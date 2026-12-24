"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Sparkles, Send, RefreshCw } from "lucide-react";
import type { Match } from "@/types";
import { requestJson } from "@/lib/api";

interface PredictionsWidgetProps {
  matchId: string;
  match: Match;
}

interface CommunityPrediction {
  id: string;
  type: "result" | "top_scorer" | "highest_wicket_taker";
  prediction: string;
  confidence: number;
  userId: string;
}

interface PredictionResponse {
  success: boolean;
  data: CommunityPrediction[];
}

interface InsightResponse {
  success: boolean;
  data: { available: boolean; insight?: string; message?: string; generatedAt?: string };
}

const predictionTypes = [
  { value: "result", label: "Match result" },
  { value: "top_scorer", label: "Top scorer" },
  { value: "highest_wicket_taker", label: "Top wicket-taker" },
] as const;

export default function PredictionsWidget({ matchId, match }: PredictionsWidgetProps) {
  const [predictions, setPredictions] = useState<CommunityPrediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [insight, setInsight] = useState("");
  const [insightError, setInsightError] = useState("");
  const [isRefreshingInsight, setIsRefreshingInsight] = useState(false);
  const [type, setType] = useState<CommunityPrediction["type"]>("result");
  const [prediction, setPrediction] = useState("");
  const [confidence, setConfidence] = useState(70);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadPredictions = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      const result = await requestJson<PredictionResponse>(`/api/predictions/${matchId}`);
      setPredictions(result.data || []);
      setLoadError("");
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Unable to load community predictions");
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [matchId]);

  const loadInsight = useCallback(async () => {
    setIsRefreshingInsight(true);
    setInsightError("");
    try {
      const result = await requestJson<InsightResponse>(`/api/predictions/${matchId}/ai`);
      setInsight(result.data.insight || "");
      setInsightError(result.data.message || "");
    } catch (error) {
      setInsightError(error instanceof Error ? error.message : "Unable to load an AI match insight");
      setInsight("");
    } finally {
      setIsRefreshingInsight(false);
    }
  }, [matchId]);

  useEffect(() => {
    void loadPredictions(true);
    const interval = setInterval(() => void loadPredictions(), 10000);
    return () => clearInterval(interval);
  }, [loadPredictions]);

  useEffect(() => {
    void loadInsight();
  }, [loadInsight]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = prediction.trim();
    if (!value || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError("");
    setSubmitSuccess("");
    try {
      await requestJson(`/api/predictions/${matchId}`, {
        method: "POST",
        body: JSON.stringify({ type, prediction: value, confidence }),
      });
      setPrediction("");
      setSubmitSuccess("Your prediction is in!");
      await loadPredictions();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to save your prediction");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="cricket-card">
      <div className="border-b border-gray-100 p-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-cricket-dark">
          <Sparkles className="h-5 w-5 text-purple-600" />
          Match insights
        </h2>
        <p className="mt-1 text-xs text-gray-500">{match.team1} vs {match.team2}</p>
      </div>

      <div className="p-4">
        <section className="mb-6 rounded-xl border border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wide text-purple-800">AI match insight</span>
            <button type="button" onClick={() => void loadInsight()} disabled={isRefreshingInsight} className="inline-flex items-center gap-1 text-xs font-semibold text-purple-800 transition hover:text-purple-950 disabled:opacity-50">
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshingInsight ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
          {isRefreshingInsight && !insight ? (
            <p className="text-sm text-purple-800/70">Generating an insight from the current match data…</p>
          ) : insight ? (
            <p className="text-sm leading-6 text-slate-800">{insight}</p>
          ) : (
            <p role="status" className="text-sm leading-6 text-slate-600">{insightError || "No AI insight is available right now."}</p>
          )}
        </section>

        <section>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Share your prediction</h3>
          <form onSubmit={handleSubmit} className="space-y-3">
            <label className="sr-only" htmlFor={`prediction-type-${matchId}`}>Prediction category</label>
            <select id={`prediction-type-${matchId}`} value={type} onChange={(event) => setType(event.target.value as CommunityPrediction["type"])} className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-cricket-green">
              {predictionTypes.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
            <label className="sr-only" htmlFor={`prediction-text-${matchId}`}>Your prediction</label>
            <input id={`prediction-text-${matchId}`} value={prediction} onChange={(event) => setPrediction(event.target.value)} maxLength={500} required placeholder={type === "result" ? "Who will win?" : "Who are you backing?"} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cricket-green" />
            <div className="flex items-center gap-3">
              <label htmlFor={`prediction-confidence-${matchId}`} className="shrink-0 text-xs text-gray-500">Confidence <span className="font-semibold text-gray-700">{confidence}%</span></label>
              <input id={`prediction-confidence-${matchId}`} type="range" min="0" max="100" step="5" value={confidence} onChange={(event) => setConfidence(Number(event.target.value))} className="min-w-0 flex-1 accent-emerald-700" />
              <button type="submit" disabled={!prediction.trim() || isSubmitting} aria-label="Submit prediction" className="cricket-button px-3 py-2.5">
                {isSubmitting ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Send className="h-4 w-4" />}
              </button>
            </div>
            {submitError && <p role="alert" className="text-xs text-red-700">{submitError}</p>}
            {submitSuccess && <p role="status" className="text-xs text-emerald-800">{submitSuccess}</p>}
          </form>
        </section>

        <section className="mt-6 border-t border-gray-100 pt-4">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Community predictions</h3>
          {loading ? (
            <div className="flex h-16 items-center justify-center text-sm text-gray-400">Loading predictions…</div>
          ) : loadError ? (
            <p role="alert" className="py-3 text-sm text-red-700">{loadError}</p>
          ) : predictions.length === 0 ? (
            <p className="py-3 text-center text-sm text-gray-400">No predictions yet. Start the conversation!</p>
          ) : (
            <div className="space-y-2">
              {predictions.slice(0, 5).map((item) => (
                <article key={item.id} className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 bg-gray-50 p-3">
                  <div className="min-w-0">
                    <p className="break-words text-sm font-medium text-gray-800">{item.prediction}</p>
                    <p className="mt-1 text-[10px] uppercase text-gray-400">
                      {predictionTypes.find((option) => option.value === item.type)?.label || item.type.replace(/_/g, " ")}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-gray-600">{item.confidence}%</span>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

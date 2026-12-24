"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, MessageCircle } from "lucide-react";
import type { CommentaryEntry } from "@/types";
import { requestJson } from "@/lib/api";

interface CommentaryFeedProps {
  matchId: string;
}

export default function CommentaryFeed({ matchId }: CommentaryFeedProps) {
  const [commentary, setCommentary] = useState<CommentaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoScroll, setAutoScroll] = useState(true);
  const [error, setError] = useState("");

  const commentaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchCommentary = async () => {
      try {
        const result = await requestJson<{ success: boolean; data: CommentaryEntry[] }>(
          `/api/matches/${matchId}/commentary?limit=50`
        );
        setCommentary(result.data || []);
        setError("");
      } catch (fetchError) {
        setError(fetchError instanceof Error ? fetchError.message : "Unable to load commentary");
      } finally {
        setLoading(false);
      }
    };

    fetchCommentary();
    const interval = setInterval(fetchCommentary, 2000);
    return () => clearInterval(interval);
  }, [matchId]);

  useEffect(() => {
    if (autoScroll && commentaryRef.current) {
      commentaryRef.current.scrollTop = commentaryRef.current.scrollHeight;
    }
  }, [commentary, autoScroll]);

  if (loading) {
    return (
      <div className="cricket-card h-96">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-cricket-dark flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-cricket-green" />
            Commentary
          </h2>
        </div>
        <div className="p-6 flex flex-col items-center justify-center text-gray-400">
          <Clock className="mb-2 h-8 w-8 animate-spin opacity-50" />
          <p className="text-sm">Bringing you live commentary...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="cricket-card flex flex-col h-[600px]">
      <div className="p-4 border-b border-gray-100 flex items-center justify-between">
        <h2 className="text-lg font-bold text-cricket-dark flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-cricket-green" />
          Commentary
        </h2>
        <button
          onClick={() => setAutoScroll(!autoScroll)}
          className="text-xs text-gray-500 hover:text-cricket-green transition-colors"
        >
          {autoScroll ? "Auto-scroll on" : "Auto-scroll off"}
        </button>
      </div>

      <div
        ref={commentaryRef}
        className="flex-1 overflow-y-auto p-4 space-y-3"
      >
        {commentary.length === 0 ? (
          <div role={error ? "alert" : undefined} className={`py-8 text-center text-sm ${error ? "text-red-700" : "text-gray-400"}`}>
            {error || "No commentary yet. Stay tuned!"}
          </div>
        ) : (
          commentary.map((entry, i) => (
            <div
              key={entry.id || `${entry.timecode}-${i}`}
              className={`commentary-bubble ${
                entry.type === "prediction"
                  ? "bg-purple-50 border-purple-100"
                  : entry.type === "analysis"
                    ? "bg-blue-50 border-blue-100"
                    : "bg-white border-gray-100"
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[10px] font-bold uppercase ${
                  entry.type === "prediction"
                    ? "text-purple-600"
                    : entry.type === "analysis"
                      ? "text-blue-600"
                      : "text-gray-500"
                }`}>
                  {entry.type}
                </span>
                <span className="text-[10px] text-gray-400">
                  {entry.timecode || ""}
                </span>
              </div>
              <p className="text-sm text-gray-800 leading-relaxed">
                {entry.text}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

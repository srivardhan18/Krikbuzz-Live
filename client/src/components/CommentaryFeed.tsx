"use client";

import React, { useEffect, useState } from "react";
import { MessageCircle, Sparkles, Clock, Play } from "lucide-react";
import { API_URL } from "@/lib/api";

interface CommentaryFeedProps {
  matchId: string;
}

export default function CommentaryFeed({ matchId }: CommentaryFeedProps) {
  const [commentary, setCommentary] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(true);
  const [autoScroll, setAutoScroll] = useState(true);

  const commentaryRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchCommentary = async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `${API_URL}/api/matches/${matchId}/commentary?limit=50`
        );
        const data = await res.json();
        if (data.success) {
          setCommentary(data.data || []);
        }
      } catch (err) {
        console.error("Failed to fetch commentary:", err);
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
          <Clock className="w-8 h-8 mb-2 opacity-50 animate-spin" />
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
          <div className="text-center text-gray-400 text-sm py-8">
            No commentary yet. Stay tuned!
          </div>
        ) : (
          commentary.map((entry, i) => (
            <div
              key={i}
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

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { io, type Socket } from "socket.io-client";
import { Send, UserRound, ShieldCheck } from "lucide-react";
import { SOCKET_URL } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

interface FanChatProps {
  matchId: string;
  matchTitle: string;
}

interface ChatMessage {
  id: string;
  username: string;
  message: string;
  created_at: string;
}

export default function FanChat({ matchId, matchTitle }: FanChatProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [connected, setConnected] = useState(false);
  const [sendError, setSendError] = useState("");
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const socket = io(`${SOCKET_URL}/chat`, {
      transports: ["websocket", "polling"],
      withCredentials: true,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("join_chat_room", matchId);
    });
    socket.on("disconnect", () => setConnected(false));
    socket.on("connect_error", () => setConnected(false));
    socket.on("chat_history", (history: ChatMessage[]) => setMessages(history || []));
    socket.on("new_message", (message: ChatMessage) => {
      setMessages((current) => [...current, message].slice(-100));
    });
    socket.on("chat_error", (message: string) => setSendError(message));

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [matchId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = input.trim();
    if (!message || !connected || !socketRef.current || !user) return;
    setSendError("");
    socketRef.current.emit("send_message", { matchId, message });
    setInput("");
  }

  return (
    <div className="cricket-card flex h-[500px] flex-col">
      <div className="border-b border-gray-100 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${connected ? "bg-green-500" : "bg-gray-400"}`} />
            <h2 className="flex items-center gap-2 text-lg font-bold text-cricket-dark">
              <UserRound className="h-5 w-5 text-cricket-green" />
              Fan Chat
            </h2>
          </div>
          <p className="truncate text-xs text-gray-500">{matchTitle}</p>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <ShieldCheck className="h-3 w-3 text-green-500" />
          <span className="text-xs text-gray-500">{connected ? "Connected" : "Connecting…"}</span>
        </div>
      </div>

      <div aria-live="polite" className="flex-1 space-y-2 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div className="py-8 text-center text-sm text-gray-400">Be the first to cheer!</div>
        ) : (
          messages.map((message, index) => (
            <div key={message.id || `${message.created_at}-${index}`} className={`chat-message ${message.username === user?.name ? "chat-message-own" : "chat-message-other"}`}>
              <div className="mb-1 flex items-center gap-1">
                <span className="text-[10px] font-bold text-gray-600">{message.username}</span>
                <span className="text-[10px] text-gray-400">
                  {new Date(message.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
              <p className="break-words text-sm text-gray-800">{message.message}</p>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="border-t border-gray-100 bg-gray-50 p-3">
        {sendError && <p role="alert" className="mb-2 text-xs text-red-700">{sendError}</p>}
        <div className="flex items-center gap-2">
          <span className="max-w-24 truncate rounded-lg bg-white px-2 py-2 text-xs font-medium text-gray-600" title={user?.name}>{user?.name}</span>
          <input
            type="text"
            aria-label="Chat message"
            placeholder={connected ? "Say something…" : "Reconnecting…"}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            maxLength={500}
            className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cricket-green disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!connected}
          />
          <button type="submit" aria-label="Send message" disabled={!input.trim() || !connected} className="cricket-button px-3">
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}

"use client";

import { useEffect, useState, useRef } from "react";
import io from "socket.io-client";
import { Send, User, ShieldCheck } from "lucide-react";
import { SOCKET_URL } from "@/lib/api";

interface FanChatProps {
  matchId: string;
  matchTitle: string;
}

export default function FanChat({ matchId, matchTitle }: FanChatProps) {
  const [messages, setMessages] = useState<Array<any>>([]);
  const [input, setInput] = useState("");
  const [username, setUsername] = useState("");
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    // Join chat room for this match
    socket.emit("join_chat_room", matchId);

    socket.on("chat_history", (data) => {
      setMessages(data || []);
    });

    socket.on("new_message", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      socket.disconnect();
    };
  }, [matchId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !username.trim() || !socketRef.current) return;

    const message = {
      matchId,
      userId: "user_" + Math.random().toString(36).substr(2, 9),
      username,
      message: input,
    };

    socketRef.current.emit("send_message", message);
    setInput("");
  };

  return (
    <div className="cricket-card flex flex-col h-[500px]">
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${connected ? "bg-green-500" : "bg-gray-400"}`}
            ></div>
            <h2 className="text-lg font-bold text-cricket-dark flex items-center gap-2">
              <User className="w-5 h-5 text-cricket-green" />
              Fan Chat
            </h2>
          </div>
          <p className="text-xs text-gray-500">{matchTitle}</p>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <ShieldCheck className="w-3 h-3 text-green-500" />
          <span className="text-xs text-gray-500">
            {connected ? "Connected" : "Disconnected"}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.length === 0 ? (
          <div className="text-center text-gray-400 text-sm py-8">
            Be the first to cheer!
          </div>
        ) : (
          messages.map((msg, i) => (
            <div
              key={i}
              className={`chat-message ${
                msg.username === username ? "chat-message-own" : "chat-message-other"
              }`}
            >
              <div className="flex items-center gap-1 mb-1">
                <span className="text-[10px] font-bold text-gray-600">
                  {msg.username}
                </span>
                <span className="text-[10px] text-gray-400">
                  {new Date(msg.created_at || Date.now()).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <p className="text-sm text-gray-800">{msg.message}</p>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 border-t border-gray-100 bg-gray-50">
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Your name"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-20 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-cricket-green focus:outline-none"
          />
          <input
            type="text"
            placeholder="Say something..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSend(e)}
            className="flex-1 px-4 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-cricket-green focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!username || !connected}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || !username || !connected || !socketRef.current}
            className="cricket-button px-3"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

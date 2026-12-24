const MatchService = require("../services/MatchService");
const ChatService = require("../services/ChatService");
const jwt = require("jsonwebtoken");
const { getJwtSecret } = require("../middleware/auth");

module.exports = function setupSockets(io) {
  const matchService = new MatchService();
  const chatService = new ChatService();

  // Namespace for live match updates
  const matchNs = io.of("/match");
  matchNs.on("connection", (socket) => {
    console.log("Match socket connected:", socket.id);

    // Join a match room
    socket.on("join_match", async (matchId) => {
      socket.join(`match:${matchId}`);
      console.log(`Socket ${socket.id} joined match ${matchId}`);

      try {
        const match = await matchService.getMatch(matchId);
        socket.emit("match_state", match);
      } catch (error) {
        console.error("Unable to load joined match state:", error);
        socket.emit("match_error", "Unable to load this match right now.");
      }
    });

    // Leave a match room
    socket.on("leave_match", (matchId) => {
      socket.leave(`match:${matchId}`);
    });

    // Request score update
    socket.on("request_score", async (matchId) => {
      try {
        const score = await matchService.getMatchScore(matchId);
        socket.emit("score_update", score);
      } catch (error) {
        console.error("Unable to load requested score:", error);
        socket.emit("match_error", "Unable to load this score right now.");
      }
    });

    socket.on("disconnect", () => {
      console.log("Match socket disconnected:", socket.id);
    });
  });

  // Namespace for chat
  const chatNs = io.of("/chat");
  chatNs.use((socket, next) => {
    try {
      const cookie = (socket.handshake.headers.cookie || "").split(";")
        .map((part) => part.trim())
        .find((part) => part.startsWith("krikbuzz_session="));
      if (!cookie) return next(new Error("Authentication required"));
      const token = cookie.slice("krikbuzz_session=".length);
      const session = jwt.verify(token, getJwtSecret());
      socket.data.userId = session.sub;
      return next();
    } catch {
      return next(new Error("Authentication required"));
    }
  });

  chatNs.on("connection", (socket) => {
    console.log("Chat socket connected:", socket.id);

    socket.on("join_chat_room", async (matchId) => {
      socket.join(`chat:${matchId}`);
      try {
        const messages = await chatService.getRecentMessages(matchId);
        socket.emit("chat_history", messages);
      } catch (error) {
        console.error("Unable to load chat history:", error);
        socket.emit("chat_error", "Unable to load chat messages right now.");
      }
    });

    socket.on("send_message", async (data) => {
      try {
        const message = await chatService.saveMessage({
          matchId: data?.matchId,
          message: data?.message,
          userId: socket.data.userId,
        });
        chatNs.to(`chat:${data.matchId}`).emit("new_message", message);
      } catch (error) {
        console.error("Unable to save chat message:", error);
        socket.emit("chat_error", "Your message could not be sent. Please try again.");
      }
    });

    socket.on("disconnect", () => {
      console.log("Chat socket disconnected:", socket.id);
    });
  });

  // Broadcast match updates to all clients in a match room
  const liveUpdateTimer = setInterval(async () => {
    try {
      const liveMatches = await matchService.getLiveMatches();
      for (const match of liveMatches) {
        const score = await matchService.getMatchScore(match.id);
        matchNs.to(`match:${match.id}`).emit("live_update", score);
      }
    } catch (error) {
      console.error("Unable to broadcast live match updates:", error);
    }
  }, 1000);
  liveUpdateTimer.unref();
  return () => clearInterval(liveUpdateTimer);
};

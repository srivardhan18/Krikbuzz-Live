const MatchService = require("../services/MatchService");
const ChatService = require("../services/ChatService");
const PredictionService = require("../services/PredictionService");

module.exports = function setupSockets(io) {
  const matchService = new MatchService();
  const chatService = new ChatService();
  const predictionService = new PredictionService();

  // Namespace for live match updates
  const matchNs = io.of("/match");
  matchNs.on("connection", (socket) => {
    console.log("Match socket connected:", socket.id);

    // Join a match room
    socket.on("join_match", (matchId) => {
      socket.join(`match:${matchId}`);
      console.log(`Socket ${socket.id} joined match ${matchId}`);

      // Send current match state for catch-up
      matchService.getMatch(matchId).then((match) => {
        socket.emit("match_state", match);
      });
    });

    // Leave a match room
    socket.on("leave_match", (matchId) => {
      socket.leave(`match:${matchId}`);
    });

    // Request score update
    socket.on("request_score", (matchId) => {
      matchService.getMatchScore(matchId).then((score) => {
        socket.emit("score_update", score);
      });
    });

    socket.on("disconnect", () => {
      console.log("Match socket disconnected:", socket.id);
    });
  });

  // Namespace for chat
  const chatNs = io.of("/chat");
  chatNs.on("connection", (socket) => {
    console.log("Chat socket connected:", socket.id);

    socket.on("join_chat_room", (matchId) => {
      socket.join(`chat:${matchId}`);
      chatService.getRecentMessages(matchId).then((messages) => {
        socket.emit("chat_history", messages);
      });
    });

    socket.on("send_message", (data) => {
      chatService.saveMessage(data).then((message) => {
        chatNs.to(`chat:${data.matchId}`).emit("new_message", message);
      });
    });

    socket.on("disconnect", () => {
      console.log("Chat socket disconnected:", socket.id);
    });
  });

  // Broadcast match updates to all clients in a match room
  setInterval(async () => {
    const liveMatches = await matchService.getLiveMatches();
    for (const match of liveMatches) {
      const score = await matchService.getMatchScore(match.id);
      matchNs.to(`match:${match.id}`).emit("live_update", score);
    }
  }, 1000);
};

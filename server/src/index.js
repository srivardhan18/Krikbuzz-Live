require("dotenv").config();

const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const matchRoutes = require("./routes/matches");
const chatRoutes = require("./routes/chat");
const predictionRoutes = require("./routes/predictions");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

app.use(cors());
app.use(express.json());

app.use("/api/matches", matchRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/predictions", predictionRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Socket.io connection handling
require("./sockets/index")(io);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Krikbuzz server running on port ${PORT}`);
});

module.exports = { app, server, io };

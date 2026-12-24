require("dotenv").config();

const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const authRoutes = require("./routes/auth");
const { getJwtSecret } = require("./middleware/auth");

const matchRoutes = require("./routes/matches");
const chatRoutes = require("./routes/chat");
const predictionRoutes = require("./routes/predictions");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));
app.use(express.json({ limit: "1mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/predictions", predictionRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use((error, _req, res, _next) => {
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500
    ? error.status
    : 500;
  const message = error.type === "entity.parse.failed"
    ? "Request body must contain valid JSON"
    : error.type === "entity.too.large"
      ? "Request body is too large"
      : status >= 500
        ? "Internal server error"
        : "Invalid request";
  if (status >= 500) console.error("Unhandled API request error:", error);
  res.status(status).json({ success: false, error: message });
});

app.use((req, res) => {
  res.status(404).json({ success: false, error: "Endpoint not found" });
});

// Socket.io connection handling
require("./sockets/index")(io);

const PORT = process.env.PORT || 3001;
const listener = Promise.resolve()
  .then(() => getJwtSecret())
  .then(() => authRoutes.initializeSchema())
  .then(() => new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(PORT, () => {
      server.removeListener("error", reject);
      console.log(`Krikbuzz server running on port ${PORT}`);
      resolve(server);
    });
  }))
  .catch((error) => {
    console.error("Unable to initialize the database or start the server:", error);
    process.exitCode = 1;
  });

module.exports = { app, server, io, listener };

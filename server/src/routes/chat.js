const express = require("express");
const ChatService = require("../services/ChatService");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
const chatService = new ChatService();

router.get("/messages", async (req, res) => {
  try {
    const { matchId } = req.query;
    if (!matchId) {
      return res
        .status(400)
        .json({ success: false, error: "matchId is required" });
    }
    const messages = await chatService.getRecentMessages(matchId);
    res.json({ success: true, data: messages });
  } catch (error) {
    console.error("Error fetching chat messages:", error);
    res.status(500).json({ success: false, error: "Failed to fetch messages" });
  }
});

router.post("/messages", requireAuth, async (req, res) => {
  try {
    const message = await chatService.saveMessage({
      matchId: req.body.matchId,
      message: req.body.message,
      userId: req.user.sub,
    });
    res.json({ success: true, data: message });
  } catch (error) {
    console.error("Error saving chat message:", error);
    res.status(500).json({ success: false, error: "Failed to send message" });
  }
});

module.exports = router;

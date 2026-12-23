const express = require("express");
const MatchService = require("../services/MatchService");

const router = express.Router();
const matchService = new MatchService();

router.get("/", async (req, res) => {
  try {
    const status = req.query.status;
    let matches;

    if (status) {
      const result = await matchService.db.query(
        "SELECT * FROM matches WHERE status = $1 ORDER BY start_time",
        [status]
      );
      matches = result.rows;
    } else {
      const result = await matchService.db.query(
        "SELECT * FROM matches ORDER BY start_time DESC"
      );
      matches = result.rows;
    }

    res.json({ success: true, data: matches });
  } catch (error) {
    console.error("Error fetching matches:", error);
    res.status(500).json({ success: false, error: "Failed to fetch matches" });
  }
});

router.get("/:matchId", async (req, res) => {
  try {
    const match = await matchService.getMatch(req.params.matchId);
    if (!match) {
      return res.status(404).json({ success: false, error: "Match not found" });
    }
    res.json({ success: true, data: match });
  } catch (error) {
    console.error("Error fetching match:", error);
    res.status(500).json({ success: false, error: "Failed to fetch match" });
  }
});

router.get("/:matchId/score", async (req, res) => {
  try {
    const score = await matchService.getMatchScore(req.params.matchId);
    res.json({ success: true, data: score });
  } catch (error) {
    console.error("Error fetching score:", error);
    res.status(500).json({ success: false, error: "Failed to fetch score" });
  }
});

router.get("/:matchId/commentary", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const commentary = await matchService.getCommentary(
      req.params.matchId,
      limit
    );
    res.json({ success: true, data: commentary });
  } catch (error) {
    console.error("Error fetching commentary:", error);
    res.status(500).json({ success: false, error: "Failed to fetch commentary" });
  }
});

router.patch("/:matchId/score", async (req, res) => {
  try {
    const scoreData = req.body;
    const updated = await matchService.updateScore(req.params.matchId, scoreData);
    res.json({ success: true, data: updated });
  } catch (error) {
    console.error("Error updating score:", error);
    res.status(500).json({ success: false, error: "Failed to update score" });
  }
});

router.post("/:matchId/commentary", async (req, res) => {
  try {
    const entry = req.body;
    const commentaryEntry = await matchService.addCommentaryEntry(
      req.params.matchId,
      entry
    );
    res.json({ success: true, data: commentaryEntry });
  } catch (error) {
    console.error("Error adding commentary:", error);
    res.status(500).json({ success: false, error: "Failed to add commentary" });
  }
});

module.exports = router;

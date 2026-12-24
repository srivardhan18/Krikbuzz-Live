const express = require("express");
const PredictionService = require("../services/PredictionService");
const MatchService = require("../services/MatchService");
const { z } = require("zod");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
const predictionService = new PredictionService();
const matchService = new MatchService();

router.get("/:matchId/ai", async (req, res) => {
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.json({
      success: true,
      data: {
        available: false,
        message: "AI match insights are unavailable until an Anthropic API key is configured.",
      },
    });
  }

  try {
    const match = await matchService.getMatch(req.params.matchId);
    if (!match) {
      return res.status(404).json({ success: false, error: "Match not found" });
    }

    const innings = match.scorecard;
    const scoreSummary = innings
      ? `${innings.score}/${innings.wickets} after ${innings.overs}.${innings.balls} overs`
      : "No innings score is available yet";
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-3-5-haiku-latest",
        max_tokens: 120,
        messages: [{
          role: "user",
          content: `Give one cautious, evidence-based live cricket match insight in at most 35 words. Do not invent statistics or claim certainty. Match: ${match.team1} vs ${match.team2}; status: ${match.status}; innings: ${match.currentInnings || "unknown"}; score: ${scoreSummary}; venue: ${match.venue || "unknown"}. If data is insufficient, say so.`,
        }],
      }),
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error("Anthropic prediction request failed:", response.status, detail);
      return res.status(502).json({ success: false, error: "AI match insight could not be generated right now" });
    }
    const result = await response.json();
    const insight = result.content?.find((item) => item.type === "text")?.text?.trim();
    if (!insight) {
      return res.status(502).json({ success: false, error: "AI returned an empty match insight" });
    }
    return res.json({
      success: true,
      data: { available: true, insight, generatedAt: new Date().toISOString() },
    });
  } catch (error) {
    console.error("Error generating AI match insight:", error);
    return res.status(500).json({ success: false, error: "Unable to generate an AI match insight right now" });
  }
});

router.get("/:matchId", async (req, res) => {
  try {
    const predictions = await predictionService.getPredictions(
      req.params.matchId
    );
    res.json({ success: true, data: predictions });
  } catch (error) {
    console.error("Error fetching predictions:", error);
    res.status(500).json({ success: false, error: "Failed to fetch predictions" });
  }
});

router.post("/:matchId", requireAuth, async (req, res) => {
  const parsed = z.object({
    type: z.enum(["result", "top_scorer", "highest_wicket_taker"]),
    prediction: z.string().trim().min(1).max(500),
    confidence: z.number().int().min(0).max(100),
  }).safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, error: "Enter a valid prediction and confidence level" });
  }
  try {
    const data = { ...parsed.data, userId: req.user.sub, matchId: req.params.matchId };
    const prediction = await predictionService.savePrediction(data);
    res.json({ success: true, data: prediction });
  } catch (error) {
    console.error("Error saving prediction:", error);
    res.status(500).json({ success: false, error: "Failed to save prediction" });
  }
});

router.get("/:matchId/summary", async (req, res) => {
  try {
    const summary = await predictionService.getPredictionSummary(
      req.params.matchId
    );
    res.json({ success: true, data: summary });
  } catch (error) {
    console.error("Error fetching prediction summary:", error);
    res.status(500).json({ success: false, error: "Failed to fetch prediction summary" });
  }
});

module.exports = router;

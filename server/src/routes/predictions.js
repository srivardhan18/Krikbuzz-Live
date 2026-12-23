const express = require("express");
const PredictionService = require("../services/PredictionService");

const router = express.Router();
const predictionService = new PredictionService();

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

router.post("/:matchId", async (req, res) => {
  try {
    const data = {
      ...req.body,
      matchId: req.params.matchId,
    };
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

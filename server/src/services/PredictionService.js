const { Pool } = require("pg");
const { mapPrediction } = require("../utils/serializers");

class PredictionService {
  constructor() {
    this.db = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
  }

  async savePrediction(data) {
    const result = await this.db.query(
      `INSERT INTO predictions (match_id, user_id, type, prediction, confidence, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       RETURNING *`,
      [data.matchId, data.userId, data.type, data.prediction, data.confidence]
    );
    return mapPrediction(result.rows[0]);
  }

  async getPredictions(matchId) {
    const result = await this.db.query(
      `SELECT * FROM predictions WHERE match_id = $1 ORDER BY created_at DESC`,
      [matchId]
    );
    return result.rows.map(mapPrediction);
  }

  async getPredictionSummary(matchId) {
    const predictions = await this.getPredictions(matchId);
    const summary = {};
    for (const p of predictions) {
      if (!summary[p.type]) summary[p.type] = [];
      summary[p.type].push(p);
    }
    return summary;
  }
}

module.exports = PredictionService;

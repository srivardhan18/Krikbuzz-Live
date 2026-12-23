const { Pool } = require("pg");
const redis = require("redis");

class MatchService {
  constructor() {
    this.db = new Pool({
      connectionString: process.env.DATABASE_URL,
    });

    this.redis = redis.createClient({
      url: process.env.REDIS_URL || "redis://localhost:6379",
    });

    this.redis.on("error", (err) => {
      console.error("Redis connection error:", err);
    });

    this.redis.connect().catch((err) => {
      console.error("Redis connection failed:", err);
    });
  }

  async getMatch(matchId) {
    // Check cache first
    const cached = await this.redis.get(`match:${matchId}`);
    if (cached) {
      return JSON.parse(cached);
    }

    // Fallback to database
    const result = await this.db.query(
      "SELECT * FROM matches WHERE id = $1",
      [matchId]
    );
    return result.rows[0] || null;
  }

  async getMatchScore(matchId) {
    const match = await this.getMatch(matchId);
    if (!match) return null;

    return {
      matchId: match.id,
      status: match.status,
      team1: match.team1,
      team2: match.team2,
      scorecard: match.scorecard,
      currentInnings: match.currentInnings,
      lastUpdated: new Date().toISOString(),
    };
  }

  async getLiveMatches() {
    const result = await this.db.query(
      "SELECT * FROM matches WHERE status = 'in_progress'"
    );
    return result.rows;
  }

  async updateScore(matchId, scoreData) {
    const result = await this.db.query(
      "UPDATE matches SET scorecard = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
      [JSON.stringify(scoreData), matchId]
    );

    // Update cache
    if (result.rows[0]) {
      await this.redis.set(
        `match:${matchId}`,
        JSON.stringify(result.rows[0]),
        { EX: 300 }
      );
    }

    return result.rows[0];
  }

  async getCommentary(matchId, limit = 50) {
    const result = await this.db.query(
      "SELECT * FROM commentary WHERE match_id = $1 ORDER BY created_at DESC LIMIT $2",
      [matchId, limit]
    );
    return result.rows.reverse();
  }

  async addCommentaryEntry(matchId, entry) {
    const result = await this.db.query(
      "INSERT INTO commentary (match_id, speaker, text, type, created_at) VALUES ($1, $2, $3, $4, NOW()) RETURNING *",
      [matchId, entry.speaker, entry.text, entry.type]
    );
    return result.rows[0];
  }
}

module.exports = MatchService;

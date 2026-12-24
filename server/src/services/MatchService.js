const { Pool } = require("pg");
const redis = require("redis");
const { mapMatch, mapCommentary } = require("../utils/serializers");
const { fetchCurrentMatches } = require("./CricketDataService");

const LIVE_MATCH_CACHE_MS = 3 * 60 * 1000;

let redisClient;

function getRedisClient() {
  if (redisClient) return redisClient;

  redisClient = redis.createClient({
    url: process.env.REDIS_URL || "redis://localhost:6379",
    socket: {
      reconnectStrategy: false,
    },
  });

  let connectionSettled = false;
  redisClient.on("error", (error) => {
    if (connectionSettled) {
      console.error("Redis cache error:", error);
    }
  });
  redisClient.connect()
    .then(() => { connectionSettled = true; })
    .catch((error) => {
      connectionSettled = true;
      console.error("Redis cache unavailable; continuing without cache:", error.message);
    });

  return redisClient;
}

class MatchService {
  constructor() {
    this.db = new Pool({
      connectionString: process.env.DATABASE_URL,
    });

    this.redis = getRedisClient();
    this.liveMatchesCache = null;
    this.liveMatchesCacheExpiresAt = 0;
    this.liveMatchesRequest = null;
  }

  async getMatch(matchId) {
    if (this.redis.isOpen) {
      try {
        const cached = await this.redis.get(`match:v2:${matchId}`);
        if (cached) return JSON.parse(cached);
      } catch (error) {
        console.error("Redis cache read failed:", error);
      }
    }

    const result = await this.db.query(
      "SELECT * FROM matches WHERE id = $1",
      [matchId]
    );
    const match = mapMatch(result.rows[0]);
    if (match && this.redis.isOpen) {
      this.redis.set(`match:v2:${matchId}`, JSON.stringify(match), { EX: 300 })
        .catch((error) => console.error("Redis cache write failed:", error));
    }
    return match;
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
    const apiKey = process.env.CRICKETDATA_API_KEY?.trim();
    if (!apiKey) {
      const result = await this.db.query(
        "SELECT * FROM matches WHERE status = 'in_progress' ORDER BY start_time DESC"
      );
      return result.rows.map(mapMatch);
    }

    if (this.liveMatchesCache && Date.now() < this.liveMatchesCacheExpiresAt) {
      return this.liveMatchesCache;
    }
    if (this.liveMatchesRequest) return this.liveMatchesRequest;

    this.liveMatchesRequest = this.refreshLiveMatches(apiKey);
    try {
      return await this.liveMatchesRequest;
    } finally {
      this.liveMatchesRequest = null;
    }
  }

  async refreshLiveMatches(apiKey) {
    const matches = await fetchCurrentMatches(apiKey);
    const client = await this.db.connect();
    try {
      await client.query("BEGIN");
      const savedMatches = [];
      for (const match of matches) {
        const result = await client.query(
          `INSERT INTO matches
             (id, status, tournament, team1, team2, venue, start_time, current_innings, scorecard)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           ON CONFLICT (id) DO UPDATE SET
             status = EXCLUDED.status,
             tournament = EXCLUDED.tournament,
             team1 = EXCLUDED.team1,
             team2 = EXCLUDED.team2,
             venue = EXCLUDED.venue,
             start_time = EXCLUDED.start_time,
             current_innings = EXCLUDED.current_innings,
             scorecard = EXCLUDED.scorecard,
             updated_at = NOW()
           RETURNING *`,
          [
            match.id,
            match.status,
            match.tournament,
            match.team1,
            match.team2,
            match.venue,
            match.startTime,
            match.currentInnings,
            match.scorecard ? JSON.stringify(match.scorecard) : null,
          ]
        );
        savedMatches.push(mapMatch(result.rows[0]));
      }
      await client.query("COMMIT");
      if (this.redis.isOpen) {
        await Promise.all(savedMatches.map((match) =>
          this.redis.del(`match:v2:${match.id}`)
            .catch((error) => console.error("Redis cache invalidation failed:", error))
        ));
      }
      this.liveMatchesCache = savedMatches;
      this.liveMatchesCacheExpiresAt = Date.now() + LIVE_MATCH_CACHE_MS;
      return savedMatches;
    } catch (error) {
      await client.query("ROLLBACK").catch(() => {});
      throw error;
    } finally {
      client.release();
    }
  }

  async updateScore(matchId, scoreData) {
    const result = await this.db.query(
      "UPDATE matches SET scorecard = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
      [JSON.stringify(scoreData), matchId]
    );

    const match = mapMatch(result.rows[0]);
    if (match && this.redis.isOpen) {
      await this.redis.set(`match:v2:${matchId}`, JSON.stringify(match), { EX: 300 })
        .catch((error) => console.error("Redis cache write failed:", error));
    }

    return match;
  }

  async getCommentary(matchId, limit = 50) {
    const result = await this.db.query(
      "SELECT * FROM commentary WHERE match_id = $1 ORDER BY created_at DESC LIMIT $2",
      [matchId, limit]
    );
    return result.rows.reverse().map(mapCommentary);
  }

  async addCommentaryEntry(matchId, entry) {
    const result = await this.db.query(
      "INSERT INTO commentary (match_id, speaker, text, type, created_at) VALUES ($1, $2, $3, $4, NOW()) RETURNING *",
      [matchId, entry.speaker, entry.text, entry.type]
    );
    return mapCommentary(result.rows[0]);
  }
}

module.exports = MatchService;

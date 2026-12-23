const { Pool } = require("pg");

class ChatService {
  constructor() {
    this.db = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
  }

  async saveMessage(data) {
    const result = await this.db.query(
      `INSERT INTO chat_messages (match_id, user_id, username, message, created_at)
       VALUES ($1, $2, $3, $4, NOW())
       RETURNING *`,
      [data.matchId, data.userId, data.username, data.message]
    );
    return result.rows[0];
  }

  async getRecentMessages(matchId, limit = 100) {
    const result = await this.db.query(
      `SELECT * FROM chat_messages WHERE match_id = $1 ORDER BY created_at DESC LIMIT $2`,
      [matchId, limit]
    );
    return result.rows.reverse();
  }

  async getAllMessages(matchId) {
    const result = await this.db.query(
      `SELECT * FROM chat_messages WHERE match_id = $1 ORDER BY created_at ASC`,
      [matchId]
    );
    return result.rows;
  }
}

module.exports = ChatService;

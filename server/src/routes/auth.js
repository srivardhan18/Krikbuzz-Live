const crypto = require("crypto");
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const { Pool } = require("pg");
const { getJwtSecret, requireAuth } = require("../middleware/auth");

const router = express.Router();
const db = new Pool({ connectionString: process.env.DATABASE_URL });
const userFields = "id, name, email, avatar, created_at, preferences";

const registrationSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(255),
  email: z.string().trim().email("Enter a valid email address").max(255),
  password: z.string().min(8, "Password must be at least 8 characters").max(72)
    .regex(/[a-z]/i, "Password must include a letter")
    .regex(/[0-9]/, "Password must include a number"),
});
const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(255),
  password: z.string().min(1, "Password is required").max(72),
});

function publicUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    avatar: row.avatar,
    createdAt: row.created_at,
    preferences: row.preferences || {},
  };
}

function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true" ||
      (process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false"),
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

function createSession(res, userId) {
  const token = jwt.sign({ sub: userId }, getJwtSecret(), { expiresIn: "7d" });
  res.cookie("krikbuzz_session", token, sessionCookieOptions());
}

function validationError(error) {
  return error.issues?.[0]?.message || "Please check your information and try again";
}

router.post("/register", async (req, res) => {
  const parsed = registrationSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, error: validationError(parsed.error) });
  }

  try {
    const { name, password } = parsed.data;
    const email = parsed.data.email.toLowerCase();
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await db.query(
      `INSERT INTO users (name, email, password_hash, preferences)
       VALUES ($1, $2, $3, '{}') RETURNING ${userFields}`,
      [name, email, passwordHash]
    );
    const user = publicUser(result.rows[0]);
    createSession(res, user.id);
    return res.status(201).json({ success: true, data: { user } });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ success: false, error: "An account with this email already exists" });
    }
    console.error("Error registering user:", error);
    return res.status(500).json({ success: false, error: "Unable to create your account right now" });
  }
});

router.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, error: validationError(parsed.error) });
  }

  try {
    const email = parsed.data.email.toLowerCase();
    const result = await db.query(
      `SELECT ${userFields}, password_hash FROM users WHERE email = $1`,
      [email]
    );
    const row = result.rows[0];
    if (!row || !row.password_hash || !(await bcrypt.compare(parsed.data.password, row.password_hash))) {
      return res.status(401).json({ success: false, error: "Email or password is incorrect" });
    }
    const user = publicUser(row);
    createSession(res, user.id);
    return res.json({ success: true, data: { user } });
  } catch (error) {
    console.error("Error signing in user:", error);
    return res.status(500).json({ success: false, error: "Unable to sign in right now" });
  }
});

router.post("/logout", (_req, res) => {
  res.clearCookie("krikbuzz_session", {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true" ||
      (process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false"),
    sameSite: "lax",
    path: "/",
  });
  return res.json({ success: true });
});

router.get("/session", async (req, res) => {
  const cookie = (req.get("cookie") || "").split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("krikbuzz_session="));
  if (!cookie) {
    return res.json({ success: true, data: { user: null } });
  }

  try {
    const session = jwt.verify(cookie.slice("krikbuzz_session=".length), getJwtSecret());
    const result = await db.query(`SELECT ${userFields} FROM users WHERE id = $1`, [session.sub]);
    if (!result.rows[0]) {
      res.clearCookie("krikbuzz_session", { ...sessionCookieOptions(), maxAge: undefined });
      return res.json({ success: true, data: { user: null } });
    }
    return res.json({ success: true, data: { user: publicUser(result.rows[0]) } });
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      res.clearCookie("krikbuzz_session", { ...sessionCookieOptions(), maxAge: undefined });
      return res.json({ success: true, data: { user: null } });
    }
    console.error("Error restoring session:", error);
    return res.status(500).json({ success: false, error: "Unable to restore your session right now" });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  try {
    const result = await db.query(`SELECT ${userFields} FROM users WHERE id = $1`, [req.user.sub]);
    if (!result.rows[0]) {
      return res.status(401).json({ success: false, error: "Session expired. Please sign in again." });
    }
    return res.json({ success: true, data: { user: publicUser(result.rows[0]) } });
  } catch (error) {
    console.error("Error fetching authenticated user:", error);
    return res.status(500).json({ success: false, error: "Unable to load your account right now" });
  }
});

router.patch("/preferences", requireAuth, async (req, res) => {
  const preferencesSchema = z.object({
    favoriteTeams: z.array(z.string().trim().min(1).max(100)).max(30).optional(),
    notificationPreferences: z.object({
      matchUpdates: z.boolean().optional(),
      chatMessages: z.boolean().optional(),
      predictions: z.boolean().optional(),
    }).strict().optional(),
    theme: z.enum(["light", "dark", "system"]).optional(),
  }).strict();
  const parsed = preferencesSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, error: validationError(parsed.error) });
  }

  try {
    const result = await db.query(
      `UPDATE users
       SET preferences = COALESCE(preferences, '{}'::jsonb) || $1::jsonb
       WHERE id = $2
       RETURNING ${userFields}`,
      [JSON.stringify(parsed.data), req.user.sub]
    );
    if (!result.rows[0]) {
      return res.status(404).json({ success: false, error: "Account not found" });
    }
    return res.json({ success: true, data: { user: publicUser(result.rows[0]) } });
  } catch (error) {
    console.error("Error updating user preferences:", error);
    return res.status(500).json({ success: false, error: "Unable to update preferences right now" });
  }
});

router.post("/forgot-password", async (req, res) => {
  const parsed = z.object({ email: z.string().trim().email().max(255) }).safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, error: "Enter a valid email address" });
  }
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    return res.status(503).json({
      success: false,
      error: "Password reset email is not configured. Please contact the site administrator.",
    });
  }

  const client = await db.connect();
  try {
    const userResult = await client.query(
      "SELECT id, email FROM users WHERE email = $1",
      [parsed.data.email.toLowerCase()]
    );
    if (userResult.rows[0]) {
      const token = crypto.randomBytes(32).toString("base64url");
      const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
      await client.query("BEGIN");
      await client.query("DELETE FROM password_reset_tokens WHERE user_id = $1", [userResult.rows[0].id]);
      await client.query(
        `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
         VALUES ($1, $2, NOW() + INTERVAL '1 hour')`,
        [userResult.rows[0].id, tokenHash]
      );
      await client.query("COMMIT");

      const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/$/, "");
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM,
          to: [userResult.rows[0].email],
          subject: "Reset your Krikbuzz Live password",
          text: `Use this link within one hour to reset your password:\n\n${frontendUrl}/auth/reset-password?token=${encodeURIComponent(token)}\n\nIf you did not request this, you can ignore this email.`,
        }),
      });
      if (!response.ok) {
        const detail = await response.text();
        console.error("Password reset email delivery failed:", response.status, detail);
        await client.query("DELETE FROM password_reset_tokens WHERE user_id = $1", [userResult.rows[0].id]);
        return res.status(502).json({ success: false, error: "Unable to send a password reset email right now" });
      }
    }
    return res.json({
      success: true,
      message: "If an account exists for that email, a password reset link is on its way.",
    });
  } catch (error) {
    if (client) {
      await client.query("ROLLBACK").catch(() => {});
    }
    console.error("Error requesting password reset:", error);
    return res.status(500).json({ success: false, error: "Unable to request a password reset right now" });
  } finally {
    client.release();
  }
});

router.post("/reset-password", async (req, res) => {
  const parsed = z.object({
    token: z.string().min(32).max(128),
    password: registrationSchema.shape.password,
  }).safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, error: validationError(parsed.error) });
  }

  const tokenHash = crypto.createHash("sha256").update(parsed.data.token).digest("hex");
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const resetResult = await client.query(
      `SELECT user_id FROM password_reset_tokens
       WHERE token_hash = $1 AND expires_at > NOW() FOR UPDATE`,
      [tokenHash]
    );
    if (!resetResult.rows[0]) {
      await client.query("ROLLBACK");
      return res.status(400).json({ success: false, error: "This password reset link is invalid or has expired" });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const userId = resetResult.rows[0].user_id;
    await client.query("UPDATE users SET password_hash = $1 WHERE id = $2", [passwordHash, userId]);
    await client.query("DELETE FROM password_reset_tokens WHERE user_id = $1", [userId]);
    await client.query("COMMIT");
    return res.json({ success: true, message: "Password updated. You can now sign in." });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("Error resetting password:", error);
    return res.status(500).json({ success: false, error: "Unable to reset your password right now" });
  } finally {
    client.release();
  }
});

router.initializeSchema = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      avatar TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      preferences JSONB DEFAULT '{}'
    );
    ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS preferences JSONB DEFAULT '{}';
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      token_hash CHAR(64) NOT NULL UNIQUE,
      expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);
};
router.closeDatabase = () => db.end();

module.exports = router;

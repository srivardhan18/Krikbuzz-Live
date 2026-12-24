const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { test } = require("node:test");

const databaseUrl = process.env.TEST_DATABASE_URL;

test("registration, session restore, preferences, login, and logout persist against PostgreSQL", {
  skip: databaseUrl ? false : "Set TEST_DATABASE_URL to run the PostgreSQL auth integration flow",
}, async (t) => {
  process.env.DATABASE_URL = databaseUrl;
  process.env.JWT_SECRET ||= "integration-test-secret-only-not-for-production";
  process.env.COOKIE_SECURE = "false";

  const express = require("express");
  const { Pool } = require("pg");
  const authRoutes = require("../src/routes/auth");
  const database = new Pool({ connectionString: databaseUrl });
  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRoutes);
  await authRoutes.initializeSchema();

  const server = await new Promise((resolve) => {
    const listener = app.listen(0, () => resolve(listener));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const email = `fan-${randomUUID()}@example.test`;
  t.after(async () => {
    await database.query("DELETE FROM users WHERE email = $1", [email]);
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
    await database.end();
    await authRoutes.closeDatabase();
  });

  const registerResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "Cricket Fan", email, password: "Cricket123" }),
  });
  assert.equal(registerResponse.status, 201);
  const registration = await registerResponse.json();
  assert.equal(registration.data.user.email, email);
  assert.equal("password_hash" in registration.data.user, false);
  const sessionCookie = registerResponse.headers.get("set-cookie")?.split(";")[0];
  assert.match(sessionCookie || "", /^krikbuzz_session=/);

  const initialSession = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { cookie: sessionCookie },
  });
  assert.equal((await initialSession.json()).data.user.id, registration.data.user.id);
  const restoredSession = await fetch(`${baseUrl}/api/auth/session`, {
    headers: { cookie: sessionCookie },
  });
  assert.equal((await restoredSession.json()).data.user.id, registration.data.user.id);

  const preferenceResponse = await fetch(`${baseUrl}/api/auth/preferences`, {
    method: "PATCH",
    headers: { "content-type": "application/json", cookie: sessionCookie },
    body: JSON.stringify({
      favoriteTeams: ["Mumbai Indians"],
      notificationPreferences: { matchUpdates: false },
    }),
  });
  assert.equal(preferenceResponse.status, 200);
  const savedPreferences = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { cookie: sessionCookie },
  });
  assert.deepEqual((await savedPreferences.json()).data.user.preferences, {
    favoriteTeams: ["Mumbai Indians"],
    notificationPreferences: { matchUpdates: false },
  });

  const duplicate = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "Cricket Fan", email: email.toUpperCase(), password: "Cricket123" }),
  });
  assert.equal(duplicate.status, 409);

  const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password: "Cricket123" }),
  });
  assert.equal(loginResponse.status, 200);
  const loginCookie = loginResponse.headers.get("set-cookie")?.split(";")[0];
  const invalidLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password: "WrongPass123" }),
  });
  assert.equal(invalidLogin.status, 401);

  const logoutResponse = await fetch(`${baseUrl}/api/auth/logout`, {
    method: "POST",
    headers: { cookie: loginCookie },
  });
  assert.equal(logoutResponse.status, 200);
  assert.match(logoutResponse.headers.get("set-cookie") || "", /(?:Max-Age=0|Expires=Thu, 01 Jan 1970)/i);
});

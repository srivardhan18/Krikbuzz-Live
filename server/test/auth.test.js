const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const express = require("express");
const authRoutes = require("../src/routes/auth");

let server;
let baseUrl;

before(async () => {
  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRoutes);
  server = await new Promise((resolve) => {
    const listener = app.listen(0, () => resolve(listener));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
});

test("registration rejects invalid emails before accessing the database", async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "Cricket Fan", email: "not-an-email", password: "Cricket123" }),
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /email/i);
});

test("registration rejects weak passwords before accessing the database", async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "Cricket Fan", email: "fan@example.com", password: "short" }),
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /8 characters/i);
});

test("forgot password rejects malformed addresses without sending email", async () => {
  const response = await fetch(`${baseUrl}/api/auth/forgot-password`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "invalid" }),
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /valid email/i);
});

test("account details require a valid authenticated session", async () => {
  const response = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(response.status, 401);
  assert.match((await response.json()).error, /authentication required/i);
});

test("session restoration returns an anonymous session without an authentication error", async () => {
  const response = await fetch(`${baseUrl}/api/auth/session`);
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).data.user, null);
});

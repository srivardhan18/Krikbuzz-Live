const assert = require("node:assert/strict");
const { test } = require("node:test");
const { fetchCurrentMatches, mapCurrentMatch } = require("../src/services/CricketDataService");

const activeMatch = {
  id: "2d448290-d882-4e67-9a4a-f62dfea9a51a",
  name: "Team A vs Team B",
  matchType: "t20",
  status: "India need 30 runs",
  venue: "Example Ground",
  dateTimeGMT: "2026-12-24T08:30:00",
  teams: ["Team A", "Team B"],
  score: [
    { r: 170, w: 6, o: 20, inning: "Team A Inning 1" },
    { r: 141, w: 4, o: 14.3, inning: "Team B Inning 1" },
  ],
};

test("maps provider score summaries without inventing scorecard details", () => {
  const match = mapCurrentMatch(activeMatch);

  assert.equal(match.id, activeMatch.id);
  assert.equal(match.status, "in_progress");
  assert.equal(match.team1, "Team A");
  assert.equal(match.team2, "Team B");
  assert.equal(match.currentInnings, "2nd");
  assert.equal(match.startTime, "2026-12-24T08:30:00.000Z");
  assert.deepEqual(match.scorecard, {
    overs: 14,
    balls: 3,
    score: 141,
    wickets: 4,
  });
});

test("filters scheduled and completed fixtures from the current live list", async () => {
  const scheduled = {
    ...activeMatch,
    id: "3d448290-d882-4e67-9a4a-f62dfea9a51a",
    status: "Match not started",
    matchStarted: false,
    score: [],
  };
  const completed = {
    ...activeMatch,
    id: "4d448290-d882-4e67-9a4a-f62dfea9a51a",
    status: "Team A won by 29 runs",
    matchEnded: true,
  };
  const matches = await fetchCurrentMatches("provider-test-key", async () => ({
    ok: true,
    json: async () => ({ status: "success", data: [scheduled, activeMatch, completed] }),
  }));

  assert.deepEqual(matches.map((match) => match.id), [activeMatch.id]);
});

test("requests the documented current-match endpoint without exposing the API key", async () => {
  let requestUrl;
  const matches = await fetchCurrentMatches("provider-test-key", async (url) => {
    requestUrl = new URL(url);
    return { ok: true, json: async () => ({ status: "success", data: [] }) };
  });

  assert.equal(requestUrl.origin, "https://api.cricapi.com");
  assert.equal(requestUrl.pathname, "/v1/currentMatches");
  assert.equal(requestUrl.searchParams.get("apikey"), "provider-test-key");
  assert.equal(requestUrl.searchParams.get("offset"), "0");
  assert.deepEqual(matches, []);
});

test("reports provider authentication failures without echoing credentials", async () => {
  await assert.rejects(
    fetchCurrentMatches("private-provider-key", async () => ({
      ok: false,
      status: 401,
    })),
    (error) => {
      assert.match(error.message, /rejected the API key/i);
      assert.equal(error.message.includes("private-provider-key"), false);
      return true;
    }
  );
});

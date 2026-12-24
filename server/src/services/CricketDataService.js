const CURRENT_MATCHES_URL = "https://api.cricapi.com/v1/currentMatches";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

class CricketDataError extends Error {
  constructor(message, statusCode = 502) {
    super(message);
    this.name = "CricketDataError";
    this.statusCode = statusCode;
  }
}

function mapInnings(score) {
  if (!score || typeof score !== "object" || score.r == null || score.w == null || score.o == null) {
    return null;
  }

  const runs = Number(score.r);
  const wickets = Number(score.w);
  const oversText = String(score.o ?? "");
  const oversMatch = /^(\d+)(?:\.(\d+))?$/.exec(oversText);
  if (!Number.isFinite(runs) || runs < 0 || !Number.isFinite(wickets) ||
    wickets < 0 || wickets > 10 || !oversMatch) return null;

  const balls = Number(oversMatch[2] || 0);
  if (balls > 5) return null;

  return {
    overs: Number(oversMatch[1]),
    balls,
    score: runs,
    wickets,
  };
}

function normalizeStartTime(match) {
  const value = typeof match.dateTimeGMT === "string" && match.dateTimeGMT.trim()
    ? match.dateTimeGMT.trim()
    : typeof match.date === "string" && match.date.trim()
      ? `${match.date.trim()}T00:00:00Z`
      : "";
  if (!value) return null;

  const utcValue = /^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/i.test(value)
    ? value
    : `${value}Z`;
  const timestamp = Date.parse(utcValue);
  return Number.isNaN(timestamp) ? null : new Date(timestamp).toISOString();
}

function mapCurrentMatch(match) {
  if (!match || typeof match !== "object" || typeof match.id !== "string" ||
    !UUID_PATTERN.test(match.id)) {
    throw new CricketDataError("CricketData returned a match without a valid id");
  }

  if (!Array.isArray(match.teams) || match.teams.length < 2 ||
    match.teams.slice(0, 2).some((team) => typeof team !== "string" || !team.trim())) {
    throw new CricketDataError("CricketData returned a match without two team names");
  }

  const scoreEntries = Array.isArray(match.score)
    ? match.score
    : match.score && typeof match.score === "object"
      ? [match.score]
      : [];
  const scorecard = mapInnings(scoreEntries[scoreEntries.length - 1]);
  const statusText = typeof match.status === "string" ? match.status.toLowerCase() : "";
  const completed = match.matchEnded === true ||
    /\b(won|drawn|abandoned|cancelled|no result|completed|ended)\b/.test(statusText);
  const notStarted = match.matchStarted === false ||
    /\b(not started|scheduled|starts at|starting soon|toss pending)\b/.test(statusText);
  const status = completed
    ? "completed"
    : notStarted && !scorecard
      ? "not_started"
      : "in_progress";

  return {
    id: match.id,
    status,
    tournament: typeof match.seriesName === "string" && match.seriesName.trim()
      ? match.seriesName.trim()
      : typeof match.matchType === "string" && match.matchType.trim()
        ? match.matchType.trim().toUpperCase()
        : "Cricket",
    team1: match.teams[0].trim(),
    team2: match.teams[1].trim(),
    venue: typeof match.venue === "string" ? match.venue : "",
    startTime: normalizeStartTime(match),
    currentInnings: scoreEntries.length > 1 ||
      /\b(2nd|second|innings? 2)\b/i.test(scoreEntries[scoreEntries.length - 1]?.inning || "")
      ? "2nd"
      : "1st",
    scorecard,
  };
}

async function fetchCurrentMatches(apiKey, fetchImpl = globalThis.fetch) {
  if (!apiKey || !apiKey.trim()) {
    throw new CricketDataError("Set CRICKETDATA_API_KEY to enable live match data", 503);
  }

  const url = new URL(CURRENT_MATCHES_URL);
  url.searchParams.set("apikey", apiKey.trim());
  url.searchParams.set("offset", "0");

  let response;
  try {
    response = await fetchImpl(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10000),
    });
  } catch (error) {
    const message = error.name === "TimeoutError"
      ? "CricketData did not respond in time"
      : "Unable to reach CricketData";
    throw new CricketDataError(message);
  }

  if (!response.ok) {
    const message = response.status === 401 || response.status === 403
      ? "CricketData rejected the API key"
      : response.status === 429
        ? "CricketData API request limit reached"
        : "CricketData is temporarily unavailable";
    throw new CricketDataError(message);
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new CricketDataError("CricketData returned an invalid response");
  }

  if (payload?.status !== "success") {
    throw new CricketDataError("CricketData rejected the request; check the API key and usage limit");
  }
  if (!Array.isArray(payload.data)) {
    throw new CricketDataError("CricketData response did not contain a match list");
  }

  return payload.data
    .map(mapCurrentMatch)
    .filter((match) => match.status === "in_progress");
}

module.exports = { CricketDataError, fetchCurrentMatches, mapCurrentMatch };

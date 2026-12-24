const jwt = require("jsonwebtoken");

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32 || secret.startsWith("replace-this-")) {
    throw new Error("JWT_SECRET must be configured with at least 32 characters");
  }
  return secret;
}

function requireAuth(req, res, next) {
  const cookieHeader = req.get("cookie") || "";
  const cookieToken = cookieHeader.split(";").map((part) => part.trim())
    .find((part) => part.startsWith("krikbuzz_session="))
    ?.slice("krikbuzz_session=".length);
  const header = req.get("authorization");
  const headerToken = header?.startsWith("Bearer ") ? header.slice(7) : null;
  const token = cookieToken || headerToken;

  if (!token) {
    return res.status(401).json({ success: false, error: "Authentication required" });
  }

  try {
    req.user = jwt.verify(token, getJwtSecret());
    return next();
  } catch {
    return res.status(401).json({ success: false, error: "Session expired. Please sign in again." });
  }
}

module.exports = { getJwtSecret, requireAuth };

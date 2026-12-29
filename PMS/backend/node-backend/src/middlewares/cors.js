const config = require("../config/env");

function corsMiddleware(req, res, next) {
  const origin = req.headers.origin;
  const allowedOrigins = config.allowedOrigins;

  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.setHeader(
    "Access-Control-Allow-Headers",
    req.headers["access-control-request-headers"] || "*",
  );

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
}

module.exports = corsMiddleware;

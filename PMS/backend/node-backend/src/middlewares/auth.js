const jwt = require("jsonwebtoken");
const config = require("../config/env");
const ApiError = require("../utils/ApiError");

function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(new ApiError(401, "Authentication token is required"));
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    req.user = payload;
    return next();
  } catch {
    return next(new ApiError(401, "Invalid or expired authentication token"));
  }
}

function requireManager(req, res, next) {
  if (!req.user || req.user.role !== "Manager") {
    return next(new ApiError(403, "Manager privileges are required"));
  }
  return next();
}

module.exports = { authenticate, requireManager };

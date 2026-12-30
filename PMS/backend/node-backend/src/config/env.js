const path = require("node:path");

try {
  process.loadEnvFile(path.resolve(__dirname, "../../.env"));
} catch {
  // .env is optional; fall back to process.env and defaults.
}

const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://localhost:4173",
  "http://127.0.0.1:5173",
];

function getMongoUri() {
  if (process.env.MONGODB_URI) {
    const dbName = process.env.MONGODB_DB;
    if (dbName && !/\/[^/?]+(\?|$)/.test(process.env.MONGODB_URI)) {
      return `${process.env.MONGODB_URI.replace(/\/$/, "")}/${dbName}`;
    }
    return process.env.MONGODB_URI;
  }
  const dbName = process.env.MONGODB_DB || "worksphere_pms";
  return `mongodb://127.0.0.1:27017/${dbName}`;
}

function getAllowedOrigins() {
  const raw = process.env.CORS_ALLOWED_ORIGINS;
  if (!raw) return DEFAULT_ALLOWED_ORIGINS;
  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

const config = {
  get port() {
    return Number(process.env.PORT || 8080);
  },
  get mongoUri() {
    return getMongoUri();
  },
  get jwtSecret() {
    return process.env.JWT_SECRET || "worksphere-dev-jwt-secret-change-in-production";
  },
  get jwtExpiresIn() {
    return process.env.JWT_EXPIRES_IN || "7d";
  },
  get seedEnabled() {
    return process.env.SEED_DATA !== "false";
  },
  get allowedOrigins() {
    return getAllowedOrigins();
  },
    get openaiApiKey() {
    return process.env.OPENAI_API_KEY;
  },
};

module.exports = config;

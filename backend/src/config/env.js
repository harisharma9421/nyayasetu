import dotenv from "dotenv";

dotenv.config();

const getEnv = (key, defaultValue = undefined) => {
  const value = process.env[key];
  if (value === undefined || value === "") {
    return defaultValue;
  }
  return value;
};

export const env = Object.freeze({
  nodeEnv: getEnv("NODE_ENV", "development"),
  port: Number(getEnv("PORT", 4000)),
  mongoUri: getEnv("MONGODB_URI", "mongodb://127.0.0.1:27017/nyayasetu"),
  jwtSecret: getEnv("JWT_SECRET", "change-me-in-prod"),
  jwtExpiresIn: getEnv("JWT_EXPIRES_IN", "7d"),
  corsOrigin: getEnv("CORS_ORIGIN", "http://localhost:3000,http://localhost:5173,http://localhost:8080,http://localhost:8081,http://localhost:8082"),
  rateLimitWindowMs: Number(getEnv("RATE_LIMIT_WINDOW_MS", 15 * 60 * 1000)),
  rateLimitMax: Number(getEnv("RATE_LIMIT_MAX", 100)),
  // Optional Gemini provider for issue analysis
  geminiApiKey:
    getEnv("GEMINI_API_KEY") ||
    getEnv("GOOGLE_API_KEY") ||
    getEnv("GOOGLE_GENERATIVE_AI_API_KEY"),
  // Gemini model used across the backend.
  // We standardise on gemini-2.5-flash for all SDK calls.
  geminiModel: getEnv("GEMINI_MODEL", "gemini-2.5-flash"),
  adminInviteCode: getEnv("ADMIN_INVITE_CODE", "nyayasetu-admin-2026"),
});

// Validate critical env vars
if (!env.geminiApiKey) {
  // We only throw in production or if explicitly required, but the user asked to "Throw error if missing"
  // so we will warn in dev and throw in prod, or just throw always if it's critical.
  // User said: "Validate that GEMINI_API_KEY exists on startup. Throw error if missing"
  // So I will throw.
  throw new Error("FATAL: GEMINI_API_KEY is not configured in .env");
}


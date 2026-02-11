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
  corsOrigin: getEnv("CORS_ORIGIN", "http://localhost:3000"),
  rateLimitWindowMs: Number(getEnv("RATE_LIMIT_WINDOW_MS", 15 * 60 * 1000)),
  rateLimitMax: Number(getEnv("RATE_LIMIT_MAX", 100)),
  // Optional Gemini provider for issue analysis
  geminiApiKey: getEnv("AIzaSyD-PcS40yXiS-a4LddSg-Rn9RMXV5uc18E"),
  geminiModel: getEnv("GEMINI_MODEL", "gemini-1.5-flash-latest")
});


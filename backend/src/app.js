import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import mongoSanitize from "express-mongo-sanitize";
import xss from "xss-clean";
import hpp from "hpp";
import "express-async-errors";

import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import { ApiResponse } from "./utils/ApiResponse.js";

// Routes
import authRoutes from "./routes/auth.routes.js";
import civicIssueRoutes from "./routes/civicIssue.routes.js";
import caseExtrasRoutes from "./routes/caseExtras.routes.js";
import lawRoutes from "./routes/law.routes.js";
import authorityRoutes from "./routes/authority.routes.js";
import quizRoutes from "./routes/quiz.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import antigravityRoutes from "./routes/antigravity.routes.js";
import adminRoutes from "./routes/admin.routes.js";

const app = express();

// Trust proxy for rate limiting and secure cookies when behind a proxy
app.set("trust proxy", 1);

// Security middlewares
app.use(helmet());
const allowedOrigins = (env.corsOrigin || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser / same-origin requests (e.g. Postman, curl)
      if (!origin) {
        return callback(null, true);
      }
      if (allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true
  })
);

const limiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false
});
app.use("/api", limiter);

// Body parsers
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Sanitization & hardening
app.use(mongoSanitize());
app.use(xss());
app.use(hpp());

// Logging
if (env.nodeEnv !== "production") {
  app.use(morgan("dev"));
}

// Health check
app.get("/health", (req, res) => {
  res.json(ApiResponse.success("NyayaSetu backend is healthy"));
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/issues", civicIssueRoutes);

app.use("/api/laws", lawRoutes);
app.use("/api/authorities", authorityRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/antigravity", antigravityRoutes);
app.use("/api", caseExtrasRoutes);
app.use("/api/admin", adminRoutes);

// 404 handler
app.use((req, res) => {
  return res.status(404).json(
    ApiResponse.error("Route not found", [
      { message: `Cannot ${req.method} ${req.originalUrl}` }
    ])
  );
});

// Centralized error handler
app.use(errorHandler);

export { app };


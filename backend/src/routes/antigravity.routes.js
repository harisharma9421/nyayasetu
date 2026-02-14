
import { Router } from "express";
import { analyzeIssue } from "../controllers/antigravity.controller.js";
import { env } from "../config/env.js";
import rateLimit from "express-rate-limit";

const router = Router();

// Specific rate limit for AI endpoints to prevent abuse/cost overruns
const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20, // Lower limit for AI calls
    message: "Too many AI analysis requests, please try again later."
});

router.post("/analyze", aiLimiter, analyzeIssue);

export default router;

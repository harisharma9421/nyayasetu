import express from "express";
import Joi from "joi";
import { chatWithNyayaAI } from "../controllers/chat.controller.js";
import { getChatHistory } from "../controllers/caseExtras.controller.js";
import { validate } from "../middlewares/validation.middleware.js";
import { env } from "../config/env.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const router = express.Router();

const chatSchema = Joi.object({
  messages: Joi.array()
    .items(
      Joi.object({
        role: Joi.string().valid("user", "assistant").required(),
        content: Joi.string().required()
      })
    )
    .min(1)
    .required(),
  // Optional case identifier to associate chat messages with a case
  caseId: Joi.string().hex().length(24).optional()
});

router.get("/health", (req, res) => {
  const configured = Boolean(env.geminiApiKey);
  return res.json(
    ApiResponse.success("Chat provider status", {
      provider: "gemini",
      configured,
      model: env.geminiModel,
    })
  );
});

router.post("/", validate(chatSchema), chatWithNyayaAI);

// Fetch chat history (optionally filtered by caseId for a specific case)
router.get("/history", getChatHistory);

export default router;


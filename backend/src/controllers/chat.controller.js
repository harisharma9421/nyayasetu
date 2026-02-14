import { env } from "../config/env.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { geminiService } from "../services/gemini.service.js";
import { ChatMessage } from "../models/ChatMessage.model.js";
import { CaseTimelineEvent } from "../models/CaseTimelineEvent.model.js";

export const chatWithNyayaAI = async (req, res) => {
  if (!env.geminiApiKey) {
    throw new ApiError(500, "Gemini API is not configured", [], true, "GEMINI_MISCONFIGURED");
  }

  const { messages, caseId } = req.body;
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new ApiError(400, "Messages array is required", [], true, "CHAT_VALIDATION_ERROR");
  }

  const systemPrompt =
    "You are NyayaSetu, a civic-awareness assistant for Indian law. " +
    "You explain rights, IPC sections, procedures, and authorities in simple language. " +
    "You DO NOT give personalised legal advice or tell users exactly what to do; " +
    "you only provide general information and options, and encourage consulting a lawyer for specific cases.";

  try {
    const reply = await geminiService.chat(messages, systemPrompt);

    // Best-effort persistence of chat history after a successful AI response.
    // Does not affect the main chat flow if it fails.
    const userId = req.user?._id || req.user?.id || null;
    const latestUserMessage = messages.filter((m) => m.role === "user").at(-1);

    if (latestUserMessage) {
      void ChatMessage.insertMany([
        {
          caseId: caseId || null,
          userId,
          sender: "user",
          message: latestUserMessage.content,
        },
        {
          caseId: caseId || null,
          userId,
          sender: "ai",
          message: reply,
        },
      ]).catch((err) => {
        console.error("[chat] Failed to persist chat messages:", err);
      });

      // Also append a lightweight timeline event for case-linked conversations.
      if (caseId) {
        void CaseTimelineEvent.create({
          caseId,
          userId,
          eventTitle: "Chat updated",
          eventDescription: "New conversation exchange with NyayaSetu in chat assistant.",
        }).catch((err) => {
          console.error("[chat] Failed to append chat timeline event:", err);
        });
      }
    }

    return res.json(ApiResponse.success("Chat response", { reply }));
  } catch (error) {
    // Log detailed error for debugging
    console.error("[chat] Gemini service error:", {
      message: error.message,
      stack: error.stack,
      error: error.toString()
    });

    // Return user-friendly error message
    const errorMessage = error.message || "Failed to generate response. Please try again.";
    throw new ApiError(502, `Gemini API error: ${errorMessage}`, [], true, "GEMINI_CHAT_ERROR");
  }
};

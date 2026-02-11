import { env } from "../config/env.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

export const chatWithNyayaAI = async (req, res) => {
  if (!env.geminiApiKey) {
    throw new ApiError(500, "Gemini API is not configured", [], true, "GEMINI_MISCONFIGURED");
  }

  const { messages } = req.body;
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new ApiError(400, "Messages array is required", [], true, "CHAT_VALIDATION_ERROR");
  }

  const systemPrompt =
    "You are NyayaSetu, a civic-awareness assistant for Indian law. " +
    "You explain rights, IPC sections, procedures, and authorities in simple language. " +
    "You DO NOT give personalised legal advice or tell users exactly what to do; " +
    "you only provide general information and options, and encourage consulting a lawyer for specific cases.";

  const conversation = messages
    .map((m) => `${m.role === "user" ? "Citizen" : "Assistant"}: ${m.content}`)
    .join("\n");

  const prompt = `${systemPrompt}\n\nConversation so far:\n${conversation}\n\nAssistant:`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${encodeURIComponent(
        env.geminiApiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }]
        })
      }
    );

    if (!response.ok) {
      throw new ApiError(502, "Gemini chat request failed", [], true, "GEMINI_CHAT_ERROR");
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "I could not generate a response right now.";

    return res.json(ApiResponse.success("Chat response", { reply: text }));
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(502, "Gemini chat request failed", [], true, "GEMINI_CHAT_ERROR");
  }
};


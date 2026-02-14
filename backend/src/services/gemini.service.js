import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../config/env.js";

/**
 * Gemini Service - Centralized service for all Gemini API interactions.
 * Uses @google/generative-ai SDK with a single, standard model:
 *
 *   const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
 */
class GeminiService {
  constructor() {
    if (!env.geminiApiKey) {
      throw new Error("Gemini API key is missing");
    }

    this.genAI = new GoogleGenerativeAI(env.geminiApiKey);
  }

  /**
   * Get a configured model instance for a given system instruction.
   * Always uses the gemini-2.5-flash model.
   */
  _getModel(systemInstruction = "") {
    const config = {
      model: "gemini-2.5-flash"
    };

    if (systemInstruction) {
      config.systemInstruction = {
        parts: [{ text: systemInstruction }]
      };
    }

    // SDK builds the correct endpoint internally; no manual URLs or apiVersion.
    return this.genAI.getGenerativeModel(config);
  }

  /**
   * Chat with Gemini - generates conversational response.
   * @param {Array<{role: "user"|"assistant", content: string}>} messages
   * @param {string} systemPrompt
   * @returns {Promise<string>}
   */
  async chat(messages, systemPrompt = "") {
    try {
      const model = this._getModel(systemPrompt);

      const contents = messages.map((msg) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }]
      }));

      const generationConfig = {
        maxOutputTokens: 1024,
        temperature: 0.7
      };

      const safetySettings = [
        { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_ONLY_HIGH" },
        { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_ONLY_HIGH" },
        { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_ONLY_HIGH" },
        { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_ONLY_HIGH" }
      ];

      console.log("[geminiService] Chat request", {
        model: "gemini-2.5-flash",
        messages: messages.length
      });

      const result = await model.generateContent({
        contents,
        generationConfig,
        safetySettings
      });

      const response = await result.response;
      const text = response.text();

      if (!text) {
        const finishReason = response.candidates?.[0]?.finishReason;
        throw new Error(`Empty response from Gemini (finishReason: ${finishReason || "unknown"})`);
      }

      return text;
    } catch (error) {
      console.error("[geminiService] Chat error", {
        message: error.message,
        stack: error.stack
      });
      throw error;
    }
  }

  /**
   * Generate structured JSON content from Gemini.
   * @param {string} prompt
   * @param {string} systemInstruction
   * @returns {Promise<Object>}
   */
  async generateJSON(prompt, systemInstruction = "") {
    try {
      const model = this._getModel(systemInstruction);

      const generationConfig = {
        temperature: 0.4,
        topP: 0.8,
        topK: 40,
        maxOutputTokens: 2048,
        responseMimeType: "application/json"
      };

      console.log("[geminiService] GenerateJSON request", {
        model: "gemini-2.5-flash"
      });

      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig
      });

      const response = await result.response;
      const text = response.text();

      if (!text) {
        const finishReason = response.candidates?.[0]?.finishReason;
        throw new Error(`Empty response from Gemini (finishReason: ${finishReason || "unknown"})`);
      }

      try {
        return JSON.parse(text);
      } catch (parseError) {
        console.error("[geminiService] Failed to parse Gemini JSON", {
          snippet: text.substring(0, 200),
          error: parseError.message
        });
        throw new Error(`Invalid JSON received from AI service: ${parseError.message}`);
      }
    } catch (error) {
      console.error("[geminiService] GenerateJSON error", {
        message: error.message,
        stack: error.stack
      });
      throw error;
    }
  }
}

export const geminiService = new GeminiService();

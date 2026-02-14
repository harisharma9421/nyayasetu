import { env } from "../config/env.js";
import { geminiService } from "./gemini.service.js";

/**
 * Use Google's Gemini API to analyse a free-text civic issue description.
 * This is optional; if no API key is configured or the request fails,
 * callers should fall back to rule-based classification.
 */
export const analyzeIssueWithAI = async (description) => {
  if (!env.geminiApiKey) {
    return null;
  }

  const systemPrompt =
    "You are an assistant that analyses Indian civic and legal issues. " +
    "Given a short description from a citizen, you MUST return a single JSON object with this exact shape:\n" +
    "{\n" +
    '  "category": "municipal_services|police_crime|domestic_violence|corruption|property_dispute|traffic_violation|rti_request|other",\n' +
    '  "fearScore": { "numeric": number (0-100), "label": "low|medium|high" },\n' +
    '  "safeActions": [ "short bullet points" ],\n' +
    '  "impactIfIgnored": { "legal": string, "social": string, "civic": string },\n' +
    '  "procedureSteps": [ { "title": string, "description": string, "estimatedDays": number, "actor": string } ],\n' +
    '  "evidenceItems": [ { "label": string, "description": string } ]\n' +
    "}\n" +
    "The content must be realistic but high-level and non-specific. DO NOT include any explanation outside the JSON.";

  const userPrompt = `Issue description from citizen:\n"${description}"\n\nReturn ONLY the JSON object.`;

  try {
    const parsed = await geminiService.generateJSON(userPrompt, systemPrompt);

    if (!parsed || typeof parsed !== "object") {
      console.warn("[aiIssueAnalysis] Invalid parsed JSON structure");
      return null;
    }

    return parsed;
  } catch (error) {
    console.error("[aiIssueAnalysis] Gemini service error:", {
      message: error.message,
      stack: error.stack,
      error: error.toString()
    });
    return null;
  }
};

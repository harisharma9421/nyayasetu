import { env } from "../config/env.js";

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
    '  \"category\": \"municipal_services|police_crime|domestic_violence|corruption|property_dispute|traffic_violation|rti_request|other\",\n' +
    '  \"fearScore\": { \"numeric\": number (0-100), \"label\": \"low|medium|high\" },\n' +
    '  \"safeActions\": [ \"short bullet points\" ],\n' +
    '  \"impactIfIgnored\": { \"legal\": string, \"social\": string, \"civic\": string },\n' +
    '  \"procedureSteps\": [ { \"title\": string, \"description\": string, \"estimatedDays\": number, \"actor\": string } ],\n' +
    '  \"evidenceItems\": [ { \"label\": string, \"description\": string } ]\n' +
    "}\n" +
    "The content must be realistic but high-level and non-specific. DO NOT include any explanation outside the JSON.";

  const userPrompt = `Issue description from citizen:\n"${description}"\n\nReturn ONLY the JSON object.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${encodeURIComponent(
        env.geminiApiKey
      )}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }]
            }
          ]
        })
      }
    );

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;

    const jsonStart = text.indexOf("{");
    const jsonEnd = text.lastIndexOf("}");
    if (jsonStart === -1 || jsonEnd === -1) return null;
    const jsonText = text.slice(jsonStart, jsonEnd + 1);
    const parsed = JSON.parse(jsonText);

    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
};



import Joi from "joi";
import { geminiService } from "../services/gemini.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

const analyzeSchema = Joi.object({
    description: Joi.string().min(15).max(2000).required().messages({
        "string.min": "Description must be at least 15 characters long",
        "string.max": "Description cannot exceed 2000 characters",
        "any.required": "Description is required"
    }),
});

export const analyzeIssue = async (req, res) => {
    // 1. Validation
    const { error, value } = analyzeSchema.validate(req.body);
    if (error) {
        throw new ApiError(400, error.details[0].message);
    }

    const { description } = value;

    // 2. System Prompt Engineering
    const systemPrompt = `
    You are an advanced AI legal assistant for Indian civic and criminal law.
    Your task is to analyze a user's situation and provide a structured assessment.
    
    Output MUST be a valid JSON object with the following schema:
    {
      "severityScore": number (1-10),
      "severityLevel": "Low" | "Medium" | "High" | "Critical",
      "ipcSection": "Relevant IPC/BNS sections (comma separated) or N/A",
      "summary": "Brief 1-sentence summary of the legal/civic issue",
      "procedureSteps": ["Step 1", "Step 2", "Step 3", ...],
      "cautionAdvice": "Important safety or legal warning"
    }

    Analyze the following situation:
    "${description}"
    
    Ensure the tone is professional, empathetic, and legally accurate for India.
  `;

    try {
        // 3. AI Processing
        const analysisResult = await geminiService.generateJSON(
            `Analyze this case: ${description}`,
            systemPrompt
        );

        // 4. Response
        return res.status(200).json(
            ApiResponse.success("Issue analysis completed successfully", analysisResult)
        );

    } catch (err) {
        console.error("Antigravity Analysis Error:", err);
        throw new ApiError(500, "AI analysis failed. Please try again later.");
    }
};

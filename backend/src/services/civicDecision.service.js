import { CivicIssue } from "../models/CivicIssue.model.js";
import { CaseTimelineEvent } from "../models/CaseTimelineEvent.model.js";
import { Law } from "../models/Law.model.js";
import { EvidenceChecklist } from "../models/EvidenceChecklist.model.js";
import { findBestAuthority } from "./authorityMapper.service.js";
import { calculateSeverity } from "./severityEngine.service.js";
import { generateProcedureSteps } from "./procedureEngine.service.js";
import { analyzeIssueWithAI } from "./aiIssueAnalysis.service.js";

/**
 * Very lightweight rule-based classifier for civic issues.
 * In production this can be replaced by an ML / LLM pipeline,
 * but the surrounding API and data contracts can remain stable.
 */
const categorizeIssue = (description) => {
  const text = description.toLowerCase();

  if (text.includes("garbage") || text.includes("waste") || text.includes("road")) {
    return "municipal_services";
  }
  if (text.includes("harass") || text.includes("assault") || text.includes("threat")) {
    return "police_harassment";
  }
  if (text.includes("bribe") || text.includes("corrupt")) {
    return "corruption";
  }

  return "general_rights";
};

export const analyzeCivicIssue = async ({ description, location, reportedBy }) => {
  let category = categorizeIssue(description);

  // Optional AI-powered analysis (Gemini). If configured, we prefer its
  // output for category, fear score, procedure steps, impact, and evidence.
  const ai = await analyzeIssueWithAI(description);
  if (ai && typeof ai.category === "string") {
    category = ai.category;
  }

  // Map category to one law via keywords / title.
  const law = await Law.findOne({
    isActive: true,
    $or: [{ keywords: category }, { title: new RegExp(category.replace(/_/g, " "), "i") }]
  }).lean();

  const authority = await findBestAuthority({
    issueCategory: category,
    location
  });

  const checklist = await EvidenceChecklist.findOne({
    isActive: true,
    issueCategory: category
  })
    .populate("lawRefs")
    .lean();

  const evidenceRequiredLevel =
    checklist?.items?.reduce((acc, item) => acc + (item.isMandatory ? item.weight || 0.5 : 0), 0) ||
    2.5;

  const baseSeverity = calculateSeverity({
    severityLevel: law?.severityLevel,
    maxPunishmentYears: law?.maxPunishmentYears,
    bailable: law?.bailable,
    category
  });

  const fearScoreFromRule = {
    numeric: baseSeverity.severityScore,
    label: baseSeverity.severityLabel.toLowerCase()
  };

  // If Gemini provided a fearScore object, prefer that; otherwise use rule-based.
  const fearScore = ai && ai.fearScore && typeof ai.fearScore.numeric === "number"
    ? {
        numeric: Math.max(0, Math.min(100, ai.fearScore.numeric)),
        label: String(ai.fearScore.label || "").toLowerCase()
      }
    : fearScoreFromRule;

  const severity = {
    severityScore: fearScore.numeric,
    severityLabel: fearScore.label === "high" ? "High" : fearScore.label === "medium" ? "Medium" : "Low",
    recommendedAction: baseSeverity.recommendedAction,
    cautionLevel: baseSeverity.cautionLevel
  };

  // Procedure steps: prefer AI's steps, otherwise fall back to rule-based generator.
  const procedureSteps =
    ai && Array.isArray(ai.procedureSteps) && ai.procedureSteps.length
      ? ai.procedureSteps.map((step, idx) => ({
          order: typeof step.order === "number" ? step.order : idx + 1,
          title: step.title || "Step",
          description: step.description || "",
          estimatedDays:
            typeof step.estimatedDays === "number" ? step.estimatedDays : baseSeverity.severityLabel === "High" ? 1 : 7,
          actor: step.actor || "citizen"
        }))
      : generateProcedureSteps({
          law,
          authority,
          severity: baseSeverity
        });

  // Impact if ignored: prefer AI values if present.
  const impactIfIgnored = {
    legal:
      ai?.impactIfIgnored?.legal ||
      (law && baseSeverity.severityLabel !== "Low"
        ? "There may be significant legal consequences or loss of rights if the issue is completely ignored."
        : "Direct legal risk appears limited, but failing to act can still affect your ability to enforce your rights later."),
    social:
      ai?.impactIfIgnored?.social ||
      (category === "domestic_violence"
        ? "Silence can normalize abuse and put you or others at continuing risk."
        : "Ignoring the issue can encourage repeat behaviour and affect community trust."),
    civic:
      ai?.impactIfIgnored?.civic ||
      "Unreported issues make it harder for authorities and planners to allocate resources and improve systems."
  };

  const safeActions =
    ai && Array.isArray(ai.safeActions) && ai.safeActions.length
      ? ai.safeActions
      : [
          "Avoid confrontation in risky situations; prioritize personal safety.",
          "Document facts (time, place, people) as soon as possible.",
          "Use official helplines or online portals when you are uncomfortable visiting offices physically.",
          "Do not share sensitive evidence publicly on social media unless you have legal advice."
        ];

  const aiEvidenceItems =
    ai && Array.isArray(ai.evidenceItems)
      ? ai.evidenceItems.map((e) => ({
          label: e.label || "Supporting document",
          description: e.description || ""
        }))
      : [];

  // Persist an issue record for analytics / later continuation
  const issueDoc = await CivicIssue.create({
    title: description.slice(0, 120),
    description,
    detectedCategory: category,
    status: "guided",
    location,
    reportedBy: reportedBy || undefined,
    lawId: law?._id,
    responsibleAuthority: authority?._id,
    fearScore,
    safeActions,
    impactIfIgnored,
    evidenceChecklist: checklist ? [checklist._id] : [],
    procedureSteps,
    aiEvidenceItems
  });

  // Append an initial timeline event for this case (best-effort).
  try {
    await CaseTimelineEvent.create({
      caseId: issueDoc._id,
      userId: reportedBy || undefined,
      eventTitle: "Case created",
      eventDescription: "Issue analysed by NyayaSetu and initial guidance generated.",
      timestamp: issueDoc.createdAt
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[caseTimeline] Failed to create initial case event:", err.message);
  }

  return {
    issue: issueDoc.toObject(),
    category,
    law,
    authority,
    fearScore,
    severity,
    safeActions,
    impactIfIgnored,
    timeline: procedureSteps,
    evidenceChecklist: checklist
  };
};


/**
 * FearScore service encapsulates risk analysis scoring.
 * This is intentionally rule-based so it can later be
 * replaced or augmented with AI models without changing callers.
 */
export const computeFearScore = ({
  issueCategory,
  authorityType,
  evidenceRequiredLevel,
  legalSensitivityLevel
}) => {
  let score = 20; // base

  const highStressCategories = ["police_harassment", "domestic_violence", "corruption"];
  if (highStressCategories.includes(issueCategory)) {
    score += 25;
  }

  if (["police", "court"].includes(authorityType)) {
    score += 20;
  } else if (authorityType === "municipal") {
    score += 5;
  }

  // evidenceRequiredLevel: 1-5
  score += (evidenceRequiredLevel || 3) * 5;

  // legalSensitivityLevel: 1-5 from law
  score += (legalSensitivityLevel || 3) * 5;

  if (score > 100) score = 100;

  let label = "low";
  if (score >= 70) label = "high";
  else if (score >= 40) label = "medium";

  return {
    numeric: Math.round(score),
    label
  };
};


/**
 * Severity engine: derive a numeric severity score and qualitative label
 * using law metadata. This is deliberately deterministic and side‑effect free
 * so it can be unit tested or replaced with ML/LLM later.
 */
export const calculateSeverity = ({ severityLevel, maxPunishmentYears, bailable, category }) => {
  let base = 20;

  if (severityLevel === "medium") base = 50;
  if (severityLevel === "high") base = 80;

  // Scale by punishment duration
  if (typeof maxPunishmentYears === "number") {
    if (maxPunishmentYears >= 10) base += 10;
    else if (maxPunishmentYears >= 5) base += 5;
    else if (maxPunishmentYears <= 1) base -= 5;
  }

  // Non‑bailable offences are inherently higher risk
  if (bailable === false) {
    base += 10;
  }

  if (category && ["sexual_offence", "homicide", "serious_violence"].includes(category)) {
    base += 10;
  }

  let score = Math.max(0, Math.min(100, base));

  let label = "Low";
  if (score >= 70) label = "High";
  else if (score >= 40) label = "Medium";

  let recommendedAction = "";
  let cautionLevel = "";

  if (label === "Low") {
    recommendedAction =
      "Document the incident clearly and approach the appropriate authority through standard complaint channels.";
    cautionLevel =
      "Low legal risk, but always be honest in your statements and avoid exaggeration or false claims.";
  } else if (label === "Medium") {
    recommendedAction =
      "Gather strong documentary evidence and consider speaking to a legal aid clinic or trusted lawyer before filing.";
    cautionLevel =
      "There can be legal and reputational consequences for all parties. Proceed calmly and avoid public confrontation.";
  } else {
    recommendedAction =
      "Prioritise personal safety, contact trusted support (family, NGOs, legal aid), and avoid confronting the accused alone.";
    cautionLevel =
      "High‑stakes matter. Moving too aggressively or without guidance can increase personal, social, or legal risk.";
  }

  return {
    severityScore: Math.round(score),
    severityLabel: label,
    recommendedAction,
    cautionLevel
  };
};


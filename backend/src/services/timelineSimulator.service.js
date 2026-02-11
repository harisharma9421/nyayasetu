/**
 * Generates a simple, explainable case timeline for a civic issue.
 * This is rules-based now but can be swapped with AI later.
 */
export const generateTimelineForIssue = ({ issueCategory, authorityType }) => {
  const steps = [];
  let order = 1;

  steps.push({
    order: order++,
    title: "Capture details safely",
    description:
      "Note down what happened, when, where, and who was involved. Do this from a safe place.",
    estimatedDays: 1,
    actor: "citizen"
  });

  steps.push({
    order: order++,
    title: "Collect basic evidence",
    description:
      "Gather photos, videos, bills, IDs, and contact details of witnesses wherever it is safe and legal to do so.",
    estimatedDays: 2,
    actor: "citizen"
  });

  if (authorityType === "police") {
    steps.push({
      order: order++,
      title: "Visit nearest police station / file complaint",
      description:
        "Go to the nearest appropriate police station or use an official e‑portal to file a complaint or FIR, depending on the seriousness.",
      estimatedDays: 3,
      actor: "citizen"
    });
    steps.push({
      order: order++,
      title: "Registration and acknowledgment",
      description:
        "Police should register your complaint and provide an acknowledgment or FIR number which you must keep safely.",
      estimatedDays: 7,
      actor: "authority"
    });
  } else if (authorityType === "municipal") {
    steps.push({
      order: order++,
      title: "File grievance with municipal authority",
      description:
        "Raise a complaint via the municipal helpline, app, or office, including photos and location.",
      estimatedDays: 3,
      actor: "citizen"
    });
    steps.push({
      order: order++,
      title: "Site inspection / initial response",
      description:
        "Officials inspect the site or verify documents and provide an estimated resolution date.",
      estimatedDays: 7,
      actor: "authority"
    });
  } else {
    steps.push({
      order: order++,
      title: "Contact responsible authority",
      description:
        "Reach out to the identified authority using phone, email, or online portal with a concise description and evidence.",
      estimatedDays: 3,
      actor: "citizen"
    });
  }

  steps.push({
    order: order++,
    title: "Follow-up and escalation",
    description:
      "If there is no response within the suggested time, follow up politely and use escalation contacts when available.",
    estimatedDays: 14,
    actor: "citizen"
  });

  steps.push({
    order: order++,
    title: "Closure / further legal action",
    description:
      "Once resolved, document the outcome. If unresolved or if your rights are violated, seek legal aid or designated redressal bodies.",
    estimatedDays: 30,
    actor: "citizen"
  });

  return steps;
};


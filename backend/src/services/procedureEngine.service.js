/**
 * Procedure engine: generate dynamic procedure steps based on the law,
 * authority type, and severity. This service is rule‑based and can
 * later be replaced by a workflow engine or AI planner.
 */
export const generateProcedureSteps = ({ law, authority, severity }) => {
  const steps = [];
  let order = 1;

  steps.push({
    order: order++,
    title: "Write down what happened",
    description:
      "Record dates, times, locations, and people involved. Do this from a safe place where you will not be disturbed.",
    estimatedDays: 1,
    actor: "citizen"
  });

  steps.push({
    order: order++,
    title: "Collect supporting material",
    description:
      "Gather photos, videos, bills, messages, and contact details of witnesses that support your version of events.",
    estimatedDays: 2,
    actor: "citizen"
  });

  const authorityType = authority?.type || "generic";
  const isHigh = severity?.severityLabel === "High";

  if (authorityType === "police") {
    steps.push({
      order: order++,
      title: isHigh ? "Approach the police station or emergency helpline" : "Visit the appropriate police station",
      description: isHigh
        ? "If there is immediate danger, call the emergency number first. Otherwise, go to the police station that has jurisdiction over the place of occurrence."
        : "Go to the nearest police station in whose jurisdiction the incident occurred and explain the facts calmly.",
      estimatedDays: isHigh ? 0 : 3,
      actor: "citizen"
    });
  } else if (authorityType === "court") {
    steps.push({
      order: order++,
      title: "Consult legal aid / lawyer",
      description:
        "Seek advice from a lawyer or free legal aid clinic on the appropriate court and the type of case or petition to be filed.",
      estimatedDays: 7,
      actor: "citizen"
    });
  } else if (authorityType === "municipal") {
    steps.push({
      order: order++,
      title: "File grievance with municipal authority",
      description:
        "Use the municipal helpline, grievance portal, or office counter to submit a written complaint with evidence.",
      estimatedDays: 3,
      actor: "citizen"
    });
  } else {
    steps.push({
      order: order++,
      title: "Identify and contact the responsible authority",
      description:
        "Use NyayaSetu's authority mapper or official government websites to find the correct department and contact them with a concise summary.",
      estimatedDays: 3,
      actor: "citizen"
    });
  }

  steps.push({
    order: order++,
    title: "Seek written acknowledgment",
    description:
      "Wherever possible, obtain a written acknowledgement/receipt number or email confirming that your complaint has been received.",
    estimatedDays: 7,
    actor: "authority"
  });

  steps.push({
    order: order++,
    title: "Track progress and follow up",
    description:
      "Track your complaint using the reference number. Follow up politely if there is no action within the expected time.",
    estimatedDays: authority?.avgResponseTimeHours
      ? Math.round(authority.avgResponseTimeHours / 24)
      : 14,
    actor: "citizen"
  });

  if (isHigh) {
    steps.push({
      order: order++,
      title: "Escalate or seek protection if needed",
      description:
        "If you face threats, intimidation, or inaction in serious matters, escalate to senior officials, human rights bodies, or courts with the help of legal counsel.",
      estimatedDays: 30,
      actor: "citizen"
    });
  }

  return steps;
};


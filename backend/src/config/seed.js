import mongoose from "mongoose";
import { connectDB } from "./db.js";
import { Law } from "../models/Law.model.js";
import { Authority } from "../models/Authority.model.js";
import { EvidenceChecklist } from "../models/EvidenceChecklist.model.js";
import { QuizQuestion } from "../models/Quiz.model.js";

const IPC_JSON_URL =
  "https://raw.githubusercontent.com/civictech-India/Indian-Law-Penal-Code-Json/main/ipc.json";

// Minimal but realistic IPC dataset. This can be extended further;
// the goal here is to provide enough variety for demo/search/severity flows.
const ipcSeed = [
  {
    ipcSectionNumber: "302",
    title: "Punishment for murder",
    severityLevel: "high",
    bailable: false,
    maxPunishmentYears: 25,
    punishmentDescription: "Death penalty or imprisonment for life and fine, depending on the facts proved.",
    keywords: ["murder", "homicide", "death", "killing"]
  },
  {
    ipcSectionNumber: "304",
    title: "Culpable homicide not amounting to murder",
    severityLevel: "high",
    bailable: false,
    maxPunishmentYears: 10,
    punishmentDescription: "Imprisonment which may extend to ten years, or life, and fine depending on intention and knowledge.",
    keywords: ["culpable homicide", "death", "violence"]
  },
  {
    ipcSectionNumber: "307",
    title: "Attempt to murder",
    severityLevel: "high",
    bailable: false,
    maxPunishmentYears: 10,
    punishmentDescription: "Imprisonment up to ten years, which may extend to life, and fine.",
    keywords: ["attempt to murder", "attack", "violence"]
  },
  {
    ipcSectionNumber: "323",
    title: "Voluntarily causing hurt",
    severityLevel: "medium",
    bailable: true,
    maxPunishmentYears: 1,
    punishmentDescription: "Imprisonment up to one year, or fine, or both for causing hurt without grave consequences.",
    keywords: ["hurt", "assault", "beating"]
  },
  {
    ipcSectionNumber: "324",
    title: "Voluntarily causing hurt by dangerous weapons",
    severityLevel: "medium",
    bailable: true,
    maxPunishmentYears: 3,
    punishmentDescription: "Imprisonment up to three years, or fine, or both when hurt is caused with dangerous weapons.",
    keywords: ["weapon", "knife", "hurt", "assault"]
  },
  {
    ipcSectionNumber: "325",
    title: "Voluntarily causing grievous hurt",
    severityLevel: "high",
    bailable: true,
    maxPunishmentYears: 7,
    punishmentDescription: "Imprisonment up to seven years and fine for causing serious bodily injury.",
    keywords: ["grievous hurt", "assault", "injury"]
  },
  {
    ipcSectionNumber: "354",
    title: "Assault or criminal force to woman with intent to outrage her modesty",
    severityLevel: "high",
    bailable: true,
    maxPunishmentYears: 5,
    punishmentDescription: "Imprisonment up to five years and fine for assaulting or using criminal force with such intent.",
    keywords: ["outrage modesty", "woman", "harassment"]
  },
  {
    ipcSectionNumber: "363",
    title: "Punishment for kidnapping",
    severityLevel: "high",
    bailable: true,
    maxPunishmentYears: 7,
    punishmentDescription: "Imprisonment up to seven years and fine for kidnapping a person from lawful guardianship.",
    keywords: ["kidnapping", "abduction", "minor"]
  },
  {
    ipcSectionNumber: "375",
    title: "Rape (definition)",
    severityLevel: "high",
    bailable: false,
    maxPunishmentYears: 20,
    punishmentDescription: "Defines circumstances constituting rape; punishment provided under related sections with rigorous imprisonment.",
    keywords: ["rape", "sexual assault", "consent"]
  },
  {
    ipcSectionNumber: "376",
    title: "Punishment for rape",
    severityLevel: "high",
    bailable: false,
    maxPunishmentYears: 20,
    punishmentDescription: "Rigorous imprisonment not less than seven years, which may extend to life, and fine.",
    keywords: ["rape", "sexual offence", "punishment"]
  },
  {
    ipcSectionNumber: "406",
    title: "Criminal breach of trust",
    severityLevel: "medium",
    bailable: true,
    maxPunishmentYears: 3,
    punishmentDescription: "Imprisonment up to three years, or fine, or both for misappropriating property entrusted to someone.",
    keywords: ["breach of trust", "embezzlement", "entrusted property"]
  },
  {
    ipcSectionNumber: "409",
    title: "Criminal breach of trust by public servant or banker",
    severityLevel: "high",
    bailable: false,
    maxPunishmentYears: 10,
    punishmentDescription: "Imprisonment up to ten years, or life, and fine for breach of trust by persons in special positions.",
    keywords: ["public servant", "banker", "breach of trust"]
  },
  {
    ipcSectionNumber: "415",
    title: "Cheating",
    severityLevel: "medium",
    bailable: true,
    maxPunishmentYears: 3,
    punishmentDescription: "Defines cheating as deceiving a person and causing wrongful loss or gain.",
    keywords: ["cheating", "fraud", "deception"]
  },
  {
    ipcSectionNumber: "417",
    title: "Punishment for cheating",
    severityLevel: "medium",
    bailable: true,
    maxPunishmentYears: 1,
    punishmentDescription: "Imprisonment up to one year, or fine, or both for cheating.",
    keywords: ["cheating", "fraud"]
  },
  {
    ipcSectionNumber: "420",
    title: "Cheating and dishonestly inducing delivery of property",
    severityLevel: "medium",
    bailable: true,
    maxPunishmentYears: 7,
    punishmentDescription: "Imprisonment up to seven years and fine for cheating involving property or valuable security.",
    keywords: ["420", "fraud", "property", "dishonest"]
  },
  {
    ipcSectionNumber: "425",
    title: "Mischief",
    severityLevel: "low",
    bailable: true,
    maxPunishmentYears: 2,
    punishmentDescription: "Punishes acts causing wrongful loss or damage to property.",
    keywords: ["mischief", "damage", "property"]
  },
  {
    ipcSectionNumber: "441",
    title: "Criminal trespass",
    severityLevel: "medium",
    bailable: true,
    maxPunishmentYears: 3,
    punishmentDescription: "Unauthorised entry into property with intent to commit an offence or intimidate, insult, or annoy.",
    keywords: ["trespass", "property", "house"]
  },
  {
    ipcSectionNumber: "448",
    title: "House-trespass",
    severityLevel: "medium",
    bailable: true,
    maxPunishmentYears: 1,
    punishmentDescription: "Imprisonment up to one year, or fine, or both for unlawfully entering or remaining in a house.",
    keywords: ["house trespass", "property"]
  },
  {
    ipcSectionNumber: "354A",
    title: "Sexual harassment",
    severityLevel: "high",
    bailable: true,
    maxPunishmentYears: 3,
    punishmentDescription: "Covers unwelcome physical contact, demands for sexual favours, and other forms of harassment.",
    keywords: ["sexual harassment", "workplace", "conduct"]
  },
  {
    ipcSectionNumber: "354D",
    title: "Stalking",
    severityLevel: "medium",
    bailable: true,
    maxPunishmentYears: 3,
    punishmentDescription: "Punishes following or contacting a woman repeatedly despite clear disinterest.",
    keywords: ["stalking", "harassment", "online stalking"]
  },
  {
    ipcSectionNumber: "498A",
    title: "Cruelty by husband or relatives of husband",
    severityLevel: "high",
    bailable: false,
    maxPunishmentYears: 3,
    punishmentDescription: "Imprisonment up to three years and fine for cruelty, including dowry harassment, towards a married woman.",
    keywords: ["cruelty", "dowry", "domestic violence"]
  },
  {
    ipcSectionNumber: "354B",
    title: "Assault or use of criminal force to woman with intent to disrobe",
    severityLevel: "high",
    bailable: false,
    maxPunishmentYears: 7,
    punishmentDescription: "Imprisonment not less than three years, which may extend to seven years, and fine.",
    keywords: ["disrobe", "woman", "sexual assault"]
  },
  {
    ipcSectionNumber: "509",
    title: "Word, gesture or act intended to insult modesty of a woman",
    severityLevel: "low",
    bailable: true,
    maxPunishmentYears: 1,
    punishmentDescription: "Imprisonment up to one year, or fine, or both for insulting modesty through words or gestures.",
    keywords: ["insult", "modesty", "woman"]
  },
  {
    ipcSectionNumber: "279",
    title: "Rash driving or riding on a public way",
    severityLevel: "medium",
    bailable: true,
    maxPunishmentYears: 6 / 12,
    punishmentDescription: "Punishes driving or riding in a manner dangerous to human life or likely to cause hurt.",
    keywords: ["rash driving", "accident", "traffic"]
  },
  {
    ipcSectionNumber: "304A",
    title: "Causing death by negligence",
    severityLevel: "medium",
    bailable: true,
    maxPunishmentYears: 2,
    punishmentDescription: "Imprisonment up to two years, or fine, or both when death is caused by rash or negligent act.",
    keywords: ["negligence", "death", "accident"]
  },
  {
    ipcSectionNumber: "341",
    title: "Punishment for wrongful restraint",
    severityLevel: "low",
    bailable: true,
    maxPunishmentYears: 1 / 12,
    punishmentDescription: "Simple imprisonment up to one month, or fine, or both for wrongfully restraining any person.",
    keywords: ["wrongful restraint", "blocking way"]
  },
  {
    ipcSectionNumber: "342",
    title: "Punishment for wrongful confinement",
    severityLevel: "medium",
    bailable: true,
    maxPunishmentYears: 1,
    punishmentDescription: "Imprisonment up to one year, or fine, or both for confining someone within certain limits.",
    keywords: ["wrongful confinement", "detention"]
  },
  {
    ipcSectionNumber: "380",
    title: "Theft in dwelling house",
    severityLevel: "medium",
    bailable: true,
    maxPunishmentYears: 7,
    punishmentDescription: "Imprisonment up to seven years and fine for theft in a building used as dwelling or for custody of property.",
    keywords: ["theft", "house", "burglary"]
  },
  {
    ipcSectionNumber: "379",
    title: "Punishment for theft",
    severityLevel: "medium",
    bailable: true,
    maxPunishmentYears: 3,
    punishmentDescription: "Imprisonment up to three years, or fine, or both for theft.",
    keywords: ["theft", "stealing", "property"]
  },
  {
    ipcSectionNumber: "411",
    title: "Dishonestly receiving stolen property",
    severityLevel: "medium",
    bailable: true,
    maxPunishmentYears: 3,
    punishmentDescription: "Imprisonment up to three years, or fine, or both for receiving property knowing it to be stolen.",
    keywords: ["stolen property", "receiving", "theft"]
  },
  {
    ipcSectionNumber: "427",
    title: "Mischief causing damage to the amount of fifty rupees or more",
    severityLevel: "low",
    bailable: true,
    maxPunishmentYears: 2,
    punishmentDescription: "Imprisonment up to two years, or fine, or both where damage exceeds a specified value.",
    keywords: ["damage", "property", "mischief"]
  },
  {
    ipcSectionNumber: "268",
    title: "Public nuisance",
    severityLevel: "low",
    bailable: true,
    maxPunishmentYears: 0.5,
    punishmentDescription: "Defines public nuisance as an act or omission causing common injury, danger, or annoyance to the public.",
    keywords: ["public nuisance", "pollution", "disturbance"]
  },
  {
    ipcSectionNumber: "290",
    title: "Punishment for public nuisance in cases not otherwise provided for",
    severityLevel: "low",
    bailable: true,
    maxPunishmentYears: 0.25,
    punishmentDescription: "Provides fine for public nuisance where no specific punishment is laid down.",
    keywords: ["public nuisance", "fine"]
  }
];

const run = async () => {
  await connectDB();

  // Clean existing data
  await Promise.all([
    Law.deleteMany({}),
    Authority.deleteMany({}),
    EvidenceChecklist.deleteMany({}),
    QuizQuestion.deleteMany({})
  ]);

  // One-time migration safety: old schema had a unique index on "code".
  // After renaming to "ipcSectionNumber", that stale index can cause
  // duplicate-key errors with { code: null }. Drop it if it exists.
  try {
    // eslint-disable-next-line no-console
    console.log("Checking for legacy 'code_1' index on laws collection…");
    await Law.collection.dropIndex("code_1");
    // eslint-disable-next-line no-console
    console.log("Dropped legacy index 'code_1' on laws collection.");
  } catch (err) {
    if (err && err.codeName !== "IndexNotFound" && err.code !== 27) {
      // eslint-disable-next-line no-console
      console.warn("Unable to drop legacy index code_1 (can be ignored if not present):", err.message);
    }
  }

  // Seed core IPC sections with rich metadata
  const coreLaws = await Law.insertMany(
    ipcSeed.map((law) => ({
      ...law,
      legalText: `Legal description for IPC Section ${law.ipcSectionNumber}: ${law.title}.`,
      simplifiedText: `This section deals with ${law.title.toLowerCase()} in simple terms. It explains when the offence is made out and what maximum punishment can follow.`,
      jurisdiction: "national",
      isActive: true
    }))
  );

  // Enrich with additional IPC sections from public JSON (target ~250 total)
  try {
    const response = await fetch(IPC_JSON_URL);
    if (!response.ok) {
      // eslint-disable-next-line no-console
      console.warn("Failed to fetch IPC JSON for extended seed:", response.statusText);
    } else {
      const allSections = await response.json();
      const existingSections = new Set(ipcSeed.map((s) => String(s.ipcSectionNumber)));
      const extra = [];

      for (const entry of allSections) {
        if (!entry || entry.Section == null) continue;
        const sectionNo = String(entry.Section);
        if (existingSections.has(sectionNo)) continue;

        const title = entry.section_title || `Section ${sectionNo}`;
        const desc = entry.section_desc || "";
        const text = `${title} ${desc}`.toLowerCase();

        let severityLevel = "low";
        let maxPunishmentYears = 1;
        let bailable = true;

        if (/(murder|death|rape|kidnap|dacoit|terror|waging war)/.test(text)) {
          severityLevel = "high";
          maxPunishmentYears = 10;
          bailable = false;
        } else if (/(hurt|assault|theft|cheat|fraud|mischief|trespass|stolen|public nuisance)/.test(text)) {
          severityLevel = "medium";
          maxPunishmentYears = 3;
        }

        extra.push({
          ipcSectionNumber: sectionNo,
          title,
          legalText: desc || `Legal description for IPC Section ${sectionNo}: ${title}.`,
          simplifiedText:
            desc ||
            `This section of the Indian Penal Code deals with ${title.toLowerCase()} in simple terms.`,
          severityLevel,
          bailable,
          punishmentDescription: desc || title,
          maxPunishmentYears,
          keywords: [title.toLowerCase()],
          jurisdiction: "national",
          isActive: true
        });

        if (extra.length + ipcSeed.length >= 260) {
          break;
        }
      }

      if (extra.length) {
        await Law.insertMany(extra);
      }
    }
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn("Error while seeding extended IPC sections:", err.message);
  }

  // Example authority and checklist data for municipal issues (kept minimal but realistic)
  const municipalAuthority = await Authority.create({
    name: "City Municipal Corporation",
    type: "municipal",
    jurisdictionLevel: "city",
    coverage: {
      state: "ExampleState",
      district: "ExampleDistrict",
      city: "ExampleCity"
    },
    issueCategoriesHandled: ["municipal_services"],
    contact: {
      phone: "1800-000-111",
      email: "support@municipal.example",
      website: "https://municipal.example"
    },
    avgResponseTimeHours: 72,
    escalationContacts: [
      {
        name: "Zonal Commissioner",
        role: "Escalation Officer",
        phone: "1800-000-222",
        email: "escalation@municipal.example"
      }
    ],
    isActive: true
  });

  const lawForMunicipal =
    coreLaws[ipcSeed.findIndex((l) => l.ipcSectionNumber === "268")] || coreLaws[0];

  await EvidenceChecklist.create({
    issueCategory: "municipal_services",
    lawRefs: [lawForMunicipal._id],
    items: [
      {
        label: "Photos or videos of the issue location",
        description: "Capture clear visuals of garbage, potholes, broken lights, etc.",
        isMandatory: true,
        weight: 0.7
      },
      {
        label: "Exact location details",
        description: "Street name, nearby landmark, ward number if known.",
        isMandatory: true,
        weight: 0.6
      },
      {
        label: "Previous complaint references (if any)",
        description: "Complaint ID, email, or SMS acknowledgements.",
        isMandatory: false,
        weight: 0.4
      }
    ],
    isActive: true
  });

  await QuizQuestion.insertMany([
    {
      question: "Section 420 IPC primarily deals with which type of offence?",
      options: ["Murder", "Cheating and dishonestly inducing delivery of property", "Public nuisance", "Rash driving"],
      correctOptionIndex: 1,
      explanation: "Section 420 punishes cheating that results in delivery of property or valuable security.",
      difficulty: "medium",
      tags: ["ipc", "fraud"],
      category: "ipc_basics"
    },
    {
      question: "Which IPC section is commonly invoked for cruelty and dowry harassment against a married woman?",
      options: ["Section 375", "Section 498A", "Section 302", "Section 323"],
      correctOptionIndex: 1,
      explanation: "Section 498A penalises cruelty by husband or his relatives, including dowry-related cruelty.",
      difficulty: "easy",
      tags: ["ipc", "women_rights"],
      category: "ipc_women"
    },
    {
      question: "Rash driving on a public way is usually covered under which section?",
      options: ["Section 279", "Section 302", "Section 406", "Section 441"],
      correctOptionIndex: 0,
      explanation: "Section 279 deals with rash or negligent driving or riding on a public road.",
      difficulty: "easy",
      tags: ["traffic", "ipc"],
      category: "ipc_traffic"
    }
  ]);

  // eslint-disable-next-line no-console
  console.log("Seed data inserted successfully");
  await mongoose.disconnect();
};

run().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Seeding failed", err);
  mongoose.disconnect();
});


import mongoose from "mongoose";
import { connectDB } from "./db.js";
import { QuizQuestion } from "../models/Quiz.model.js";

const baseQuestions = [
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
  },
  {
    question: "What is the primary remedy provided under Article 32 of the Constitution of India?",
    options: ["Right to property", "Right to Constitutional Remedies (approach Supreme Court)", "Right to vote", "Right to strike"],
    correctOptionIndex: 1,
    explanation: "Article 32 allows individuals to move the Supreme Court to seek enforcement of Fundamental Rights.",
    difficulty: "medium",
    tags: ["constitution", "fundamental_rights"],
    category: "constitution"
  },
  {
    question: "Under the DK Basu guidelines, what must a police officer carry while making an arrest?",
    options: ["A weapon", "Visible and clear identification and name tag", "Handcuffs", "Arrest warrant only"],
    correctOptionIndex: 1,
    explanation: "The DK Basu guidelines mandate that arresting officers must wear visible, accurate, and clear name tags with their designations.",
    difficulty: "medium",
    tags: ["police", "arrest", "rights"],
    category: "legal_awareness"
  },
  {
    question: "What is the time limit for filing a consumer complaint in the District Forum from the cause of action?",
    options: ["1 year", "2 years", "3 years", "5 years"],
    correctOptionIndex: 1,
    explanation: "A consumer complaint must generally be filed within two years from the date on which the cause of action arose.",
    difficulty: "hard",
    tags: ["consumer", "cpa"],
    category: "legal_awareness"
  },
  {
    question: "Which number should you dial to report financial cyber fraud immediately in India?",
    options: ["100", "112", "1930", "1098"],
    correctOptionIndex: 2,
    explanation: "1930 is the National Cyber Crime Reporting Helpline number, managed by I4C, MHA.",
    difficulty: "easy",
    tags: ["cyber_crime", "helpline"],
    category: "cyber_law"
  },
  {
    question: "Is registration of FIR mandatory for cognizable offences?",
    options: ["No, it depends on the police officer", "Yes, under Section 154 CrPC (now BNSS)", "Only for serious crimes like murder", "Only if the victim pays a fee"],
    correctOptionIndex: 1,
    explanation: "Registration of FIR is mandatory if the information discloses a cognizable offence.",
    difficulty: "medium",
    tags: ["fir", "police", "crpc"],
    category: "legal_procedures"
  },
  {
    question: "Which Act guarantees the 'Right to Information' to citizens?",
    options: ["Official Secrets Act", "RTI Act, 2005", "IT Act, 2000", "Consumer Protection Act"],
    correctOptionIndex: 1,
    explanation: "The Right to Information Act, 2005 empowers citizens to seek information from public authorities.",
    difficulty: "easy",
    tags: ["rti", "transparency"],
    category: "legal_awareness"
  },
  {
    question: "Can an arrested person be detained in police custody for more than 24 hours without a Magistrate's order?",
    options: ["Yes, up to 7 days", "No", "Yes, if the crime is serious", "Yes, with permission of SP"],
    correctOptionIndex: 1,
    explanation: "An arrested person must be produced before the nearest Magistrate within 24 hours (excluding travel time).",
    difficulty: "medium",
    tags: ["arrest", "rights", "constitution"],
    category: "legal_procedures"
  }
];

const run = async () => {
  await connectDB();

  // Upsert by question text to avoid duplicates if script is rerun.
  const operations = baseQuestions.map((q) => ({
    updateOne: {
      filter: { question: q.question },
      update: { $set: q },
      upsert: true
    }
  }));

  await QuizQuestion.bulkWrite(operations);

  // eslint-disable-next-line no-console
  console.log(`Quiz seeding complete. Upserted ${operations.length} questions.`);
  await mongoose.disconnect();
};

run().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Quiz seeding failed", err);
  mongoose.disconnect();
});


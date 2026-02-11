import mongoose from "mongoose";

const { Schema } = mongoose;

const LawSchema = new Schema(
  {
    // IPC or other section identifier (e.g. "302", "420", etc.)
    ipcSectionNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    legalText: {
      type: String,
      required: true
    },
    simplifiedText: {
      type: String,
      required: true
    },
    severityLevel: {
      type: String,
      enum: ["low", "medium", "high"],
      required: true
    },
    bailable: {
      type: Boolean,
      required: true
    },
    punishmentDescription: {
      type: String,
      required: true
    },
    maxPunishmentYears: {
      type: Number,
      required: true
    },
    keywords: [
      {
        type: String,
        trim: true,
        index: true
      }
    ],
    // Optional fields to support non-IPC or state-specific laws
    jurisdiction: {
      type: String,
      enum: ["national", "state", "local"],
      default: "national"
    },
    stateCode: {
      type: String,
      trim: true
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

LawSchema.index({
  ipcSectionNumber: "text",
  title: "text",
  legalText: "text",
  simplifiedText: "text",
  keywords: "text"
});

export const Law = mongoose.model("Law", LawSchema);


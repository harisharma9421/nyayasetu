import mongoose from "mongoose";

const { Schema } = mongoose;

const CaseEvidenceItemSchema = new Schema(
  {
    caseId: {
      type: Schema.Types.ObjectId,
      ref: "CivicIssue",
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

CaseEvidenceItemSchema.index({ caseId: 1, userId: 1, createdAt: 1 });

export const CaseEvidenceItem = mongoose.model("CaseEvidenceItem", CaseEvidenceItemSchema);


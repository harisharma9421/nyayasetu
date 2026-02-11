import mongoose from "mongoose";

const { Schema } = mongoose;

const TimelineStepSchema = new Schema(
  {
    order: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    estimatedDays: { type: Number },
    actor: { type: String } // citizen, authority, court, etc.
  },
  { _id: false }
);

const ImpactAssessmentSchema = new Schema(
  {
    legal: { type: String },
    social: { type: String },
    civic: { type: String }
  },
  { _id: false }
);

const CivicIssueSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    // Detected category for analytics / UX
    detectedCategory: {
      type: String,
      required: true,
      index: true
    },
    subcategory: {
      type: String,
      trim: true
    },
    status: {
      type: String,
      enum: ["draft", "guided", "filed", "in_progress", "resolved", "closed"],
      default: "guided",
      index: true
    },
    location: {
      city: { type: String, trim: true, index: true },
      state: { type: String, trim: true, index: true },
      pincode: { type: String, trim: true }
    },
    reportedBy: {
      type: Schema.Types.ObjectId,
      ref: "User"
    },
    lawId: {
      type: Schema.Types.ObjectId,
      ref: "Law"
    },
    responsibleAuthority: {
      type: Schema.Types.ObjectId,
      ref: "Authority"
    },
    fearScore: {
      numeric: { type: Number, min: 0, max: 100 },
      label: { type: String }
    },
    safeActions: [
      {
        type: String
      }
    ],
    impactIfIgnored: ImpactAssessmentSchema,
    evidenceChecklist: [
      {
        type: Schema.Types.ObjectId,
        ref: "EvidenceChecklist"
      }
    ],
    procedureSteps: [TimelineStepSchema],
    aiEvidenceItems: [
      {
        label: { type: String },
        description: { type: String }
      }
    ]
  },
  {
    timestamps: true
  }
);

 CivicIssueSchema.index({ title: "text", description: "text" });

export const CivicIssue = mongoose.model("CivicIssue", CivicIssueSchema);


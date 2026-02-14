import mongoose from "mongoose";

const { Schema } = mongoose;

const CaseTimelineEventSchema = new Schema(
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
    eventTitle: {
      type: String,
      required: true,
      trim: true,
    },
    eventDescription: {
      type: String,
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

CaseTimelineEventSchema.index({ caseId: 1, timestamp: 1 });

export const CaseTimelineEvent = mongoose.model("CaseTimelineEvent", CaseTimelineEventSchema);


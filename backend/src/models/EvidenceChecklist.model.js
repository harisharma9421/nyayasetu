import mongoose from "mongoose";

const { Schema } = mongoose;

const EvidenceItemSchema = new Schema(
  {
    label: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    isMandatory: {
      type: Boolean,
      default: false
    },
    weight: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.5
    }
  },
  { _id: false }
);

const EvidenceChecklistSchema = new Schema(
  {
    issueCategory: {
      type: String,
      required: true,
      index: true
    },
    subcategory: {
      type: String,
      trim: true
    },
    lawRefs: [
      {
        type: Schema.Types.ObjectId,
        ref: "Law"
      }
    ],
    items: [EvidenceItemSchema],
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

EvidenceChecklistSchema.index(
  { issueCategory: 1, subcategory: 1 },
  { name: "issue_subcategory_index" }
);

export const EvidenceChecklist = mongoose.model("EvidenceChecklist", EvidenceChecklistSchema);


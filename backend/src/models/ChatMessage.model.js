import mongoose from "mongoose";

const { Schema } = mongoose;

const ChatMessageSchema = new Schema(
  {
    caseId: {
      type: Schema.Types.ObjectId,
      ref: "CivicIssue",
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    sender: {
      type: String,
      enum: ["user", "ai"],
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

ChatMessageSchema.index({ caseId: 1, createdAt: 1 });
ChatMessageSchema.index({ userId: 1, createdAt: 1 });

export const ChatMessage = mongoose.model("ChatMessage", ChatMessageSchema);


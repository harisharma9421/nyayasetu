import mongoose from "mongoose";

const { Schema } = mongoose;

const ActivityLogSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User"
    },
    sessionId: {
      type: String,
      index: true
    },
    actionType: {
      type: String,
      required: true,
      index: true
    },
    ip: {
      type: String
    },
    userAgent: {
      type: String
    },
    metadata: {
      type: Schema.Types.Mixed
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
);

ActivityLogSchema.index({ createdAt: -1 });

export const ActivityLog = mongoose.model("ActivityLog", ActivityLogSchema);


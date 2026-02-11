import mongoose from "mongoose";

const { Schema } = mongoose;

const QuizQuestionSchema = new Schema(
  {
    question: {
      type: String,
      required: true
    },
    options: [
      {
        type: String,
        required: true
      }
    ],
    correctOptionIndex: {
      type: Number,
      required: true
    },
    explanation: {
      type: String
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
      index: true
    },
    tags: [
      {
        type: String,
        trim: true,
        index: true
      }
    ],
    category: {
      type: String,
      trim: true,
      index: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

export const QuizQuestion = mongoose.model("QuizQuestion", QuizQuestionSchema);


import { QuizQuestion } from "../models/Quiz.model.js";
import { ActivityLog } from "../models/ActivityLog.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

export const getRandomQuestions = async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 10, 20);

  const pipeline = [
    { $match: { isActive: true } },
    { $sample: { size: limit } },
    {
      $project: {
        question: 1,
        options: 1,
        difficulty: 1,
        tags: 1,
        category: 1
      }
    }
  ];

  const questions = await QuizQuestion.aggregate(pipeline);

  return res.json(
    ApiResponse.success("Quiz questions fetched", {
      questions
    })
  );
};

export const submitQuiz = async (req, res) => {
  const { answers } = req.body;
  if (!Array.isArray(answers) || answers.length === 0) {
    throw new ApiError(400, "Answers array is required", [], true, "QUIZ_VALIDATION_ERROR");
  }

  const ids = answers.map((a) => a.questionId);
  const questions = await QuizQuestion.find({ _id: { $in: ids } }).lean();

  let score = 0;
  const detailed = [];

  questions.forEach((q) => {
    const given = answers.find((a) => a.questionId === q._id.toString());
    const isCorrect = given && given.selectedIndex === q.correctOptionIndex;
    if (isCorrect) score += 1;
    detailed.push({
      questionId: q._id,
      isCorrect,
      correctOptionIndex: q.correctOptionIndex,
      explanation: q.explanation
    });
  });

  const total = questions.length || 1;
  const percentage = Math.round((score / total) * 100);

  // Fire and forget activity log for analytics
  ActivityLog.create({
    userId: req.user?.id || undefined,
    actionType: "quiz_attempt",
    ip: req.ip,
    userAgent: req.headers["user-agent"],
    metadata: {
      score,
      total,
      percentage
    }
  }).catch(() => {});

  return res.json(
    ApiResponse.success("Quiz evaluated", {
      score,
      total,
      percentage,
      detailed
    })
  );
};


import express from "express";
import Joi from "joi";
import { getRandomQuestions, submitQuiz } from "../controllers/quiz.controller.js";
import { validate } from "../middlewares/validation.middleware.js";
import { optionalAuth } from "../middlewares/auth.middleware.js";

const router = express.Router();

const randomSchema = Joi.object({
  limit: Joi.number().integer().min(1).max(20).optional()
});

const submitSchema = Joi.object({
  answers: Joi.array()
    .items(
      Joi.object({
        questionId: Joi.string().required(),
        selectedIndex: Joi.number().integer().min(0).required()
      })
    )
    .min(1)
    .required()
});

router.get("/random", validate(randomSchema, "query"), getRandomQuestions);
router.post("/submit", optionalAuth, validate(submitSchema), submitQuiz);

export default router;


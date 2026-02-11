import express from "express";
import Joi from "joi";
import { chatWithNyayaAI } from "../controllers/chat.controller.js";
import { validate } from "../middlewares/validation.middleware.js";

const router = express.Router();

const chatSchema = Joi.object({
  messages: Joi.array()
    .items(
      Joi.object({
        role: Joi.string().valid("user", "assistant").required(),
        content: Joi.string().required()
      })
    )
    .min(1)
    .required()
});

router.post("/", validate(chatSchema), chatWithNyayaAI);

export default router;


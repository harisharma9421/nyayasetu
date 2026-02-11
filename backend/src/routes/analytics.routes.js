import express from "express";
import Joi from "joi";
import { getOverview, listEvents } from "../controllers/analytics.controller.js";
import { validate } from "../middlewares/validation.middleware.js";
import { authRequired } from "../middlewares/auth.middleware.js";

const router = express.Router();

const overviewSchema = Joi.object({
  since: Joi.string().isoDate().optional()
});

const listSchema = Joi.object({
  limit: Joi.number().integer().min(1).max(200).optional()
});

// Restrict analytics to privileged roles in future (for now, any authenticated user)
router.get("/overview", authRequired, validate(overviewSchema, "query"), getOverview);
router.get("/events", authRequired, validate(listSchema, "query"), listEvents);

export default router;


import express from "express";
import Joi from "joi";
import { listLaws, getLawById } from "../controllers/law.controller.js";
import { validate } from "../middlewares/validation.middleware.js";

const router = express.Router();

const listSchema = Joi.object({
  search: Joi.string().allow(""),
  jurisdiction: Joi.string().valid("national", "state", "local").optional(),
  stateCode: Joi.string().allow(""),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(50).optional()
});

const getSchema = Joi.object({
  mode: Joi.string().valid("simple", "legal", "both").optional()
});

router.get("/", validate(listSchema, "query"), listLaws);
router.get("/:id", validate(getSchema, "query"), getLawById);

export default router;


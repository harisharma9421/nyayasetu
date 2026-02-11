import express from "express";
import Joi from "joi";
import {
  navigateIssue,
  getIssueById,
  getIssueTimeline,
  getIssueImpactIfIgnored,
  getEvidenceChecklistForIssue
} from "../controllers/civicIssue.controller.js";
import { validate } from "../middlewares/validation.middleware.js";
import { optionalAuth } from "../middlewares/auth.middleware.js";

const router = express.Router();

const navigateSchema = Joi.object({
  description: Joi.string().min(10).max(4000).required(),
  location: Joi.object({
    city: Joi.string().allow(""),
    state: Joi.string().allow(""),
    district: Joi.string().allow(""),
    pincode: Joi.string().allow("")
  }).optional()
});

router.post("/navigate", optionalAuth, validate(navigateSchema), navigateIssue);
router.get("/:id", optionalAuth, getIssueById);
router.get("/:id/timeline", optionalAuth, getIssueTimeline);
router.get("/:id/impact", optionalAuth, getIssueImpactIfIgnored);
router.get("/:id/evidence", optionalAuth, getEvidenceChecklistForIssue);

export default router;


import express from "express";
import Joi from "joi";
import { authRequired, requireRole } from "../middlewares/auth.middleware.js";
import { adminListCases, adminUpdateCaseStatus } from "../controllers/admin.controller.js";
import { validate } from "../middlewares/validation.middleware.js";

const router = express.Router();

const updateStatusSchema = Joi.object({
  status: Joi.string()
    .valid("draft", "guided", "filed", "in_progress", "resolved", "closed")
    .required()
});

// All admin routes require authentication and admin role.
router.use(authRequired, requireRole("admin"));

router.get("/cases", adminListCases);
router.patch("/cases/:id/status", validate(updateStatusSchema), adminUpdateCaseStatus);

export default router;


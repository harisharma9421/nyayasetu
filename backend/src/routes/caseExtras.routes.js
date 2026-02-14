import express from "express";
import { authRequired } from "../middlewares/auth.middleware.js";
import {
  getUserCases,
  getCaseEvidenceChecklist,
  updateCaseEvidenceItemStatus,
  updateEvidenceItemById,
  getCaseTimelineEvents,
  getChatHistory,
} from "../controllers/caseExtras.controller.js";

const router = express.Router();

// All routes require authentication because they are user-specific.
router.use(authRequired);

// GET /api/user/cases
router.get("/user/cases", getUserCases);

// Evidence checklist for a specific case
// Legacy-style issue route used by existing frontend:
router.get("/issues/:id/evidence-checklist", getCaseEvidenceChecklist);
router.patch("/issues/:id/evidence-checklist/:itemId", updateCaseEvidenceItemStatus);

// New case-centric routes as per spec:
router.get("/cases/:id/evidence", getCaseEvidenceChecklist);
router.patch("/evidence/:id", updateEvidenceItemById);

// Dynamic case timeline events
// Legacy issue route:
router.get("/issues/:id/timeline/events", getCaseTimelineEvents);
// New case-centric alias:
router.get("/cases/:id/timeline", getCaseTimelineEvents);

// Case chat history – /api/cases/:id/chat
router.get("/cases/:id/chat", (req, res, next) => {
  // Delegate to shared chat history controller, using caseId from params.
  req.query.caseId = req.params.id;
  return getChatHistory(req, res, next);
});

export default router;


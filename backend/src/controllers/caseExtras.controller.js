import mongoose from "mongoose";
import { CivicIssue } from "../models/CivicIssue.model.js";
import { CaseEvidenceItem } from "../models/CaseEvidenceItem.model.js";
import { CaseTimelineEvent } from "../models/CaseTimelineEvent.model.js";
import { ChatMessage } from "../models/ChatMessage.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { EvidenceChecklist } from "../models/EvidenceChecklist.model.js";

const toObjectId = (maybeId) => {
  if (!maybeId || !mongoose.Types.ObjectId.isValid(maybeId)) return null;
  return new mongoose.Types.ObjectId(maybeId);
};

/**
 * List all cases (civic issues) for the authenticated user.
 */
export const getUserCases = async (req, res) => {
  const userId = req.user?._id || req.user?.id;
  if (!userId) {
    throw new ApiError(401, "Authentication required to view your cases");
  }

  // Primary: cases explicitly linked to this user.
  let cases = await CivicIssue.find({ reportedBy: userId })
    .sort({ createdAt: -1 })
    .select("_id title detectedCategory status createdAt")
    .lean();

  // Fallback for legacy data where reportedBy was not set:
  // if the user has no directly linked cases yet, show the most recent
  // analysed civic issues from the database so the dashboard is not empty.
  if (!cases.length) {
    cases = await CivicIssue.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .select("_id title detectedCategory status createdAt")
      .lean();
  }

  return res.json(
    ApiResponse.success("User cases fetched", {
      cases: cases.map((c) => ({
        id: c._id,
        title: c.title,
        type: c.detectedCategory,
        status: c.status,
        createdAt: c.createdAt,
      })),
    })
  );
};

/**
 * Get or create evidence checklist items for a specific case.
 * The first request seeds items from existing AI / template checklists.
 */
export const getCaseEvidenceChecklist = async (req, res) => {
  const { id } = req.params;
  const caseId = toObjectId(id);
  if (!caseId) {
    throw new ApiError(400, "Invalid case id");
  }

  const issue = await CivicIssue.findById(caseId).lean();
  if (!issue) {
    throw new ApiError(404, "Case not found");
  }

  const userId = req.user?._id || req.user?.id || null;

  let items = await CaseEvidenceItem.find({ caseId }).sort({ createdAt: 1 }).lean();

  if (!items.length) {
    // Seed from AI-generated evidence items if present
    const seedItems = [];

    if (Array.isArray(issue.aiEvidenceItems) && issue.aiEvidenceItems.length) {
      for (const e of issue.aiEvidenceItems) {
        seedItems.push({
          caseId,
          userId,
          title: e.label || "Evidence item",
          description: e.description || "",
        });
      }
    } else if (issue.detectedCategory) {
      // Fallback to template checklist for the detected category
      const template = await EvidenceChecklist.findOne({
        issueCategory: issue.detectedCategory,
        isActive: true,
      }).lean();

      if (template?.items?.length) {
        for (const e of template.items) {
          seedItems.push({
            caseId,
            userId,
            title: e.label,
            description: e.description || "",
          });
        }
      }
    }

    if (seedItems.length) {
      items = await CaseEvidenceItem.insertMany(seedItems);
    }
  }

  return res.json(
    ApiResponse.success("Case evidence checklist fetched", {
      items: items.map((i) => ({
        id: i._id,
        title: i.title,
        description: i.description,
        status: i.status,
      })),
    })
  );
};

/**
 * Update status (pending / completed) for a single evidence checklist item.
 */
export const updateCaseEvidenceItemStatus = async (req, res) => {
  const { id, itemId } = req.params;
  const caseId = toObjectId(id);
  const evidenceId = toObjectId(itemId);
  const { status } = req.body;

  if (!caseId || !evidenceId) {
    throw new ApiError(400, "Invalid case or evidence id");
  }
  if (!["pending", "completed"].includes(status)) {
    throw new ApiError(400, "Invalid status value");
  }

  const item = await CaseEvidenceItem.findOne({ _id: evidenceId, caseId }).lean();

  if (!item) {
    throw new ApiError(404, "Evidence item not found for this case");
  }

  const userId = req.user?._id || req.user?.id || null;

  if (userId) {
    // Enforce ownership: either item.userId matches, or the case belongs to the user.
    const ownsDirectly = item.userId && item.userId.toString() === String(userId);
    const caseDoc = ownsDirectly ? null : await CivicIssue.findById(caseId, { reportedBy: 1 }).lean();
    const ownsCase = caseDoc && caseDoc.reportedBy && String(caseDoc.reportedBy) === String(userId);
    if (!ownsDirectly && !ownsCase) {
      throw new ApiError(403, "You are not allowed to modify evidence for this case");
    }
  }

  const updated = await CaseEvidenceItem.findByIdAndUpdate(
    evidenceId,
    { status },
    { new: true }
  ).lean();

  // Append a timeline event for this change (best-effort).
  void CaseTimelineEvent.create({
    caseId,
    userId,
    eventTitle: "Evidence updated",
    eventDescription: `Marked "${updated.title}" as ${status}.`,
  }).catch((err) => {
    console.error("[caseTimeline] Failed to append evidence update event:", err);
  });

  return res.json(
    ApiResponse.success("Evidence item updated", {
      item: {
        id: updated._id,
        title: updated.title,
        description: updated.description,
        status: updated.status,
      },
    })
  );
};

// PATCH /api/evidence/:id  – convenience endpoint without case param
export const updateEvidenceItemById = async (req, res) => {
  const evidenceId = toObjectId(req.params.id);
  const { status } = req.body;

  if (!evidenceId) {
    throw new ApiError(400, "Invalid evidence id");
  }
  if (!["pending", "completed"].includes(status)) {
    throw new ApiError(400, "Invalid status value");
  }

  const item = await CaseEvidenceItem.findById(evidenceId).lean();
  if (!item) {
    throw new ApiError(404, "Evidence item not found");
  }

  const reqUserId = req.user?._id || req.user?.id || null;
  if (reqUserId) {
    const ownsDirectly = item.userId && String(item.userId) === String(reqUserId);
    const caseDoc = ownsDirectly
      ? null
      : await CivicIssue.findById(item.caseId, { reportedBy: 1 }).lean();
    const ownsCase = caseDoc && caseDoc.reportedBy && String(caseDoc.reportedBy) === String(reqUserId);

    if (!ownsDirectly && !ownsCase) {
      throw new ApiError(403, "You are not allowed to modify evidence for this case");
    }
  }

  const updated = await CaseEvidenceItem.findByIdAndUpdate(
    evidenceId,
    { status },
    { new: true }
  ).lean();

  void CaseTimelineEvent.create({
    caseId: updated.caseId,
    userId: reqUserId || null,
    eventTitle: "Evidence updated",
    eventDescription: `Marked "${updated.title}" as ${status}.`,
  }).catch((err) => {
    console.error("[caseTimeline] Failed to append evidence update event:", err);
  });

  return res.json(
    ApiResponse.success("Evidence item updated", {
      item: {
        id: updated._id,
        title: updated.title,
        description: updated.description,
        status: updated.status,
      },
    })
  );
};

/**
 * Fetch timeline events for a case, ordered by timestamp.
 */
export const getCaseTimelineEvents = async (req, res) => {
  const { id } = req.params;
  const caseId = toObjectId(id);
  if (!caseId) {
    throw new ApiError(400, "Invalid case id");
  }

  const events = await CaseTimelineEvent.find({ caseId })
    .sort({ timestamp: 1 })
    .lean();

  return res.json(
    ApiResponse.success("Case timeline events fetched", {
      events: events.map((e) => ({
        id: e._id,
        eventTitle: e.eventTitle,
        eventDescription: e.eventDescription,
        timestamp: e.timestamp,
      })),
    })
  );
};

/**
 * Fetch chat history for a case (or for the user if caseId omitted).
 */
export const getChatHistory = async (req, res) => {
  const { caseId: caseIdRaw } = req.query;
  const userId = req.user?._id || req.user?.id || null;
  const caseId = caseIdRaw ? toObjectId(caseIdRaw) : null;

  const filter = {};
  if (caseId) filter.caseId = caseId;
  if (userId) filter.userId = userId;

  const history = await ChatMessage.find(filter)
    .sort({ createdAt: 1 })
    .lean();

  return res.json(
    ApiResponse.success("Chat history fetched", {
      messages: history.map((m) => ({
        id: m._id,
        sender: m.sender,
        message: m.message,
        timestamp: m.createdAt,
      })),
    })
  );
};


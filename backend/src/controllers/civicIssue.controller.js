import { CivicIssue } from "../models/CivicIssue.model.js";
import { EvidenceChecklist } from "../models/EvidenceChecklist.model.js";
import { analyzeCivicIssue } from "../services/civicDecision.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

export const navigateIssue = async (req, res) => {
  const { description, location } = req.body;

  const analysis = await analyzeCivicIssue({
    description,
    location,
    reportedBy: req.user?.id
  });

  return res.status(201).json(
    ApiResponse.success("Issue analyzed successfully", {
      issueId: analysis.issue._id,
      category: analysis.category,
      applicableLaw: analysis.law,
      responsibleAuthority: analysis.authority,
      safeActions: analysis.safeActions,
      fearScore: analysis.fearScore,
      timeline: analysis.timeline,
      impactIfIgnored: analysis.impactIfIgnored,
      evidenceChecklist: analysis.evidenceChecklist
    })
  );
};

export const getIssueById = async (req, res) => {
  const { id } = req.params;
  const issue = await CivicIssue.findById(id)
    .populate("identifiedLaw responsibleAuthority evidenceChecklist")
    .lean();
  if (!issue) {
    throw new ApiError(404, "Issue not found");
  }

  return res.json(ApiResponse.success("Issue fetched", { issue }));
};

export const getIssueTimeline = async (req, res) => {
  const { id } = req.params;
  const issue = await CivicIssue.findById(id, { procedureSteps: 1 }).lean();
  if (!issue) {
    throw new ApiError(404, "Issue not found");
  }

  return res.json(
    ApiResponse.success("Case timeline retrieved", {
      issueId: id,
      timeline: issue.procedureSteps || []
    })
  );
};

export const getIssueImpactIfIgnored = async (req, res) => {
  const { id } = req.params;
  const issue = await CivicIssue.findById(id, { impactIfIgnored: 1 }).lean();
  if (!issue) {
    throw new ApiError(404, "Issue not found");
  }

  return res.json(
    ApiResponse.success('"What if I do nothing?" impact', {
      issueId: id,
      impactIfIgnored: issue.impactIfIgnored
    })
  );
};

export const getEvidenceChecklistForIssue = async (req, res) => {
  const { id } = req.params;
  const issue = await CivicIssue.findById(id, {
    detectedCategory: 1,
    subcategory: 1,
    evidenceChecklist: 1,
    aiEvidenceItems: 1
  }).lean();
  if (!issue) {
    throw new ApiError(404, "Issue not found");
  }

  let checklistDocs = [];

  if (issue.evidenceChecklist?.length) {
    checklistDocs = await EvidenceChecklist.find({
      _id: { $in: issue.evidenceChecklist }
    })
      .populate("lawRefs")
      .lean();
  } else if (issue.detectedCategory) {
    checklistDocs = await EvidenceChecklist.find({
      isActive: true,
      issueCategory: issue.detectedCategory
    })
      .populate("lawRefs")
      .lean();
  } else {
    checklistDocs = [];
  }

  // If no static checklist exists but AI suggested evidence items, expose
  // them as a virtual checklist so the frontend can render them.
  if ((!checklistDocs || checklistDocs.length === 0) && Array.isArray(issue.aiEvidenceItems)) {
    checklistDocs = [
      {
        _id: null,
        issueCategory: issue.detectedCategory || "other",
        items: issue.aiEvidenceItems.map((e) => ({
          label: e.label,
          description: e.description,
          isMandatory: true
        }))
      }
    ];
  }

  return res.json(
    ApiResponse.success("Evidence checklist fetched", {
      issueId: id,
      checklists: checklistDocs
    })
  );
};


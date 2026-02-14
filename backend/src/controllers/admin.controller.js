import mongoose from "mongoose";
import { CivicIssue } from "../models/CivicIssue.model.js";
import { User } from "../models/User.model.js";
import { CaseTimelineEvent } from "../models/CaseTimelineEvent.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

export const adminListCases = async (req, res) => {
  const issues = await CivicIssue.find({})
    .sort({ createdAt: -1 })
    .select("_id title detectedCategory status createdAt reportedBy")
    .lean();

  const userIds = issues
    .map((i) => i.reportedBy)
    .filter((id) => id && mongoose.Types.ObjectId.isValid(id));

  const users = await User.find({ _id: { $in: userIds } })
    .select("_id name email")
    .lean();

  const userMap = new Map(users.map((u) => [u._id.toString(), u]));

  const cases = issues.map((i) => ({
    id: i._id.toString(),
    title: i.title,
    type: i.detectedCategory,
    status: i.status,
    createdAt: i.createdAt,
    user: i.reportedBy
      ? {
          id: i.reportedBy.toString(),
          name: userMap.get(i.reportedBy.toString())?.name || null,
          email: userMap.get(i.reportedBy.toString())?.email || null
        }
      : null
  }));

  return res.json(ApiResponse.success("Admin case list", { cases }));
};

export const adminUpdateCaseStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const issue = await CivicIssue.findById(id);
  if (!issue) {
    throw new ApiError(404, "Case not found");
  }

  issue.status = status;
  await issue.save();

  // Append a timeline event describing this change.
  await CaseTimelineEvent.create({
    caseId: issue._id,
    userId: req.user?.id || null,
    eventTitle: "Case status updated",
    eventDescription: `Status changed to "${status}" by admin.`,
  });

  return res.json(
    ApiResponse.success("Case status updated", {
      id: issue._id,
      status: issue.status
    })
  );
};


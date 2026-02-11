import { ActivityLog } from "../models/ActivityLog.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export const getOverview = async (req, res) => {
  const since = req.query.since ? new Date(req.query.since) : undefined;
  const match = since ? { createdAt: { $gte: since } } : {};

  const [byAction, total] = await Promise.all([
    ActivityLog.aggregate([
      { $match: match },
      { $group: { _id: "$actionType", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]),
    ActivityLog.countDocuments(match)
  ]);

  return res.json(
    ApiResponse.success("Analytics overview", {
      totalEvents: total,
      byAction
    })
  );
};

export const listEvents = async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 200);

  const events = await ActivityLog.find({})
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  return res.json(ApiResponse.success("Activity events fetched", { events }));
};


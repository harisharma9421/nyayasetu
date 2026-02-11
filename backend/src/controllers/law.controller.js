import { Law } from "../models/Law.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

export const listLaws = async (req, res) => {
  const { search, jurisdiction, stateCode } = req.query;

  const filter = { isActive: true };
  if (jurisdiction) filter.jurisdiction = jurisdiction;
  if (stateCode) filter.stateCode = stateCode;

  const fullFilter = { ...filter };

  if (search) {
    const trimmed = String(search).trim();
    fullFilter.$or = [
      { ipcSectionNumber: new RegExp(trimmed, "i") },
      { title: new RegExp(trimmed, "i") },
      { simplifiedText: new RegExp(trimmed, "i") },
      { legalText: new RegExp(trimmed, "i") },
      { keywords: new RegExp(trimmed, "i") }
    ];
  }

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
  const skip = (page - 1) * limit;

  const [laws, total] = await Promise.all([
    Law.find(fullFilter)
      .sort({ ipcSectionNumber: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Law.countDocuments(fullFilter)
  ]);

  return res.json(
    ApiResponse.success("Laws fetched", {
      laws,
      page,
      limit,
      total
    })
  );
};

export const getLawById = async (req, res) => {
  const { id } = req.params;
  const { mode } = req.query; // simple | legal | both

  const law = await Law.findById(id).lean();
  if (!law) {
    throw new ApiError(404, "Law not found", [], true, "LAW_NOT_FOUND");
  }

  const payload = {
    id: law._id,
    ipcSectionNumber: law.ipcSectionNumber,
    title: law.title,
    jurisdiction: law.jurisdiction,
    stateCode: law.stateCode,
    severityLevel: law.severityLevel,
    bailable: law.bailable,
    punishmentDescription: law.punishmentDescription,
    maxPunishmentYears: law.maxPunishmentYears,
    keywords: law.keywords
  };

  if (!mode || mode === "simple") {
    payload.simplifiedText = law.simplifiedText;
  }
  if (!mode || mode === "legal") {
    payload.legalText = law.legalText;
  }

  return res.json(ApiResponse.success("Law fetched", { law: payload }));
};


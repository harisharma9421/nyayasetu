import { Authority } from "../models/Authority.model.js";
import { findBestAuthority } from "../services/authorityMapper.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

export const mapAuthority = async (req, res) => {
  const { issueCategory, location } = req.body;

  let authority = await findBestAuthority({ issueCategory, location });

  // Fallback: if no authority matches the specific category/location,
  // return the fastest active authority instead of a hard 404. This
  // keeps the UX smooth while we gradually enrich authority data.
  if (!authority) {
    authority = await Authority.findOne({ isActive: true })
      .sort({ avgResponseTimeHours: 1 })
      .lean();
  }

  if (!authority) {
    throw new ApiError(404, "No authority configured in the system", [], true, "AUTHORITY_NOT_FOUND");
  }

  return res.json(
    ApiResponse.success("Authority mapped successfully", {
      authority,
      estimatedResponseTimeHours: authority.avgResponseTimeHours
    })
  );
};

export const getAuthorityById = async (req, res) => {
  const { id } = req.params;
  const authority = await Authority.findById(id).lean();
  if (!authority) {
    throw new ApiError(404, "Authority not found");
  }

  return res.json(ApiResponse.success("Authority fetched", { authority }));
};

export const listAuthorities = async (req, res) => {
  const { type, state, city } = req.query;

  const filter = { isActive: true };
  if (type) filter.type = type;
  if (state) filter["coverage.state"] = state;
  if (city) filter["coverage.city"] = city;

  const authorities = await Authority.find(filter).sort({ name: 1 }).lean();

  return res.json(ApiResponse.success("Authorities fetched", { authorities }));
};


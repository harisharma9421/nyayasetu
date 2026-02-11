import { Authority } from "../models/Authority.model.js";

/**
 * Maps an issue category and optional location to the most appropriate authority.
 * This is intentionally simple and deterministic; can later be replaced /
 * enriched using AI / external Smart City registries without breaking API.
 */
export const findBestAuthority = async ({ issueCategory, location }) => {
  const query = {
    isActive: true,
    issueCategoriesHandled: issueCategory
  };

  // progressively relax location filters for best-effort mapping
  const locationLevels = [
    ["coverage.state", location?.state],
    ["coverage.district", location?.district],
    ["coverage.city", location?.city],
    ["coverage.ward", location?.ward]
  ];

  const buildQueryWithDepth = (depth) => {
    const q = { ...query };
    for (let i = 0; i < depth; i += 1) {
      const [field, value] = locationLevels[i];
      if (value) q[field] = value;
    }
    return q;
  };

  // Try most specific to least specific
  for (let depth = locationLevels.length; depth >= 1; depth -= 1) {
    const candidate = await Authority.findOne(buildQueryWithDepth(depth))
      .sort({ jurisdictionLevel: 1, avgResponseTimeHours: 1 })
      .lean();
    if (candidate) return candidate;
  }

  // Fallback: any authority handling this category
  const fallback = await Authority.findOne(query)
    .sort({ jurisdictionLevel: 1, avgResponseTimeHours: 1 })
    .lean();

  return fallback || null;
};


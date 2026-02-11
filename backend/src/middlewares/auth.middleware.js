import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/User.model.js";

const extractToken = (req) => {
  const authHeader = req.headers.authorization || "";
  return authHeader.startsWith("Bearer ") ? authHeader.substring(7) : null;
};

const attachUserFromPayload = async (payload, req) => {
  const user = await User.findById(payload.sub).lean();
  if (!user) {
    throw new ApiError(401, "User not found", [], true, "AUTH_USER_NOT_FOUND");
  }
  req.user = {
    id: user._id.toString(),
    role: user.role,
    isAnonymous: user.isAnonymous
  };
};

export const authRequired = async (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token) {
      return next(new ApiError(401, "Authentication token missing", [], true, "AUTH_TOKEN_MISSING"));
    }

    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret);
    } catch {
      return next(new ApiError(401, "Invalid or expired token", [], true, "AUTH_TOKEN_INVALID"));
    }

    await attachUserFromPayload(payload, req);
    return next();
  } catch (err) {
    return next(err);
  }
};

export const optionalAuth = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    return next();
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    await attachUserFromPayload(payload, req);
  } catch {
    // Silently ignore invalid token for anonymous access
  }

  return next();
};

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, "Authentication required", [], true, "AUTH_REQUIRED"));
  }
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, "Forbidden", [], true, "AUTH_FORBIDDEN"));
  }
  return next();
};



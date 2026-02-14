import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.model.js";
import { RefreshToken } from "../models/RefreshToken.model.js";
import { env } from "../config/env.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

const signAccessToken = (user) =>
  jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      isAnonymous: user.isAnonymous
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

const generateRefreshToken = async (userId) => {
  const token = jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: "30d" });
  const decoded = jwt.decode(token);
  const expiresAt = decoded?.exp ? new Date(decoded.exp * 1000) : new Date(Date.now() + 30 * 86400000);

  await RefreshToken.create({
    userId,
    token,
    expiresAt
  });

  return token;
};

export const register = async (req, res) => {
  const { name, email, password, location } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, "User with this email already exists", [], true, "AUTH_EMAIL_IN_USE");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    passwordHash,
    isAnonymous: false,
    role: "user",
    location
  });

  const token = signAccessToken(user);
  const refreshToken = await generateRefreshToken(user._id.toString());

  return res.status(201).json(
    ApiResponse.success("User registered successfully", {
      token,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })
  );
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password", [], true, "AUTH_INVALID_CREDENTIALS");
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signAccessToken(user);
  const refreshToken = await generateRefreshToken(user._id.toString());

  return res.json(
    ApiResponse.success("Login successful", {
      token,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })
  );
};

export const createAnonymousSession = async (req, res) => {
  const user = await User.create({
    isAnonymous: true,
    role: "user"
  });

  const token = signAccessToken(user);

  return res.status(201).json(
    ApiResponse.success("Anonymous session created", {
      token,
      refreshToken: null,
      user: {
        id: user._id,
        isAnonymous: true,
        role: user.role
      }
    })
  );
};

export const me = async (req, res) => {
  const user = await User.findById(req.user.id).lean();
  if (!user) {
    throw new ApiError(404, "User not found", [], true, "AUTH_USER_NOT_FOUND");
  }

  return res.json(
    ApiResponse.success("Current user fetched", {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isAnonymous: user.isAnonymous
      }
    })
  );
};

export const refresh = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    throw new ApiError(400, "Refresh token is required", [], true, "AUTH_REFRESH_MISSING");
  }

  const stored = await RefreshToken.findOne({ token: refreshToken }).lean();
  if (!stored) {
    throw new ApiError(401, "Invalid refresh token", [], true, "AUTH_REFRESH_INVALID");
  }

  if (stored.expiresAt < new Date()) {
    throw new ApiError(401, "Refresh token expired", [], true, "AUTH_REFRESH_EXPIRED");
  }

  let payload;
  try {
    payload = jwt.verify(refreshToken, env.jwtSecret);
  } catch {
    throw new ApiError(401, "Invalid refresh token", [], true, "AUTH_REFRESH_INVALID");
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw new ApiError(401, "User not found", [], true, "AUTH_USER_NOT_FOUND");
  }

  const newAccessToken = signAccessToken(user);

  return res.json(
    ApiResponse.success("Token refreshed", {
      token: newAccessToken
    })
  );
};

export const elevateToAdmin = async (req, res) => {
  const { adminCode } = req.body;
  if (!adminCode || adminCode !== env.adminInviteCode) {
    throw new ApiError(403, "Invalid admin access code", [], true, "AUTH_ADMIN_CODE_INVALID");
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    throw new ApiError(404, "User not found", [], true, "AUTH_USER_NOT_FOUND");
  }

  user.role = "admin";
  await user.save();

  const token = signAccessToken(user);
  const refreshToken = await generateRefreshToken(user._id.toString());

  return res.json(
    ApiResponse.success("Admin access granted", {
      token,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })
  );
};



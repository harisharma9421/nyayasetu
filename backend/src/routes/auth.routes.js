import express from "express";
import Joi from "joi";
import { register, login, createAnonymousSession, me, refresh, elevateToAdmin } from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validation.middleware.js";
import { authRequired } from "../middlewares/auth.middleware.js";

const router = express.Router();

const registerSchema = Joi.object({
  name: Joi.string().max(120).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(64).required(),
  location: Joi.object({
    city: Joi.string().allow(""),
    state: Joi.string().allow(""),
    pincode: Joi.string().allow("")
  }).optional()
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const refreshSchema = Joi.object({
  refreshToken: Joi.string().required()
});

const elevateSchema = Joi.object({
  adminCode: Joi.string().required()
});

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/refresh", validate(refreshSchema), refresh);
router.post("/anonymous", createAnonymousSession);
router.get("/me", authRequired, me);
router.post("/elevate-admin", authRequired, validate(elevateSchema), elevateToAdmin);

export default router;


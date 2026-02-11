import express from "express";
import Joi from "joi";
import { mapAuthority, getAuthorityById, listAuthorities } from "../controllers/authority.controller.js";
import { validate } from "../middlewares/validation.middleware.js";

const router = express.Router();

const mapSchema = Joi.object({
  issueCategory: Joi.string().required(),
  location: Joi.object({
    state: Joi.string().allow(""),
    district: Joi.string().allow(""),
    city: Joi.string().allow(""),
    ward: Joi.string().allow("")
  }).optional()
});

const listSchema = Joi.object({
  type: Joi.string().valid("police", "municipal", "court", "ombudsman", "helpline", "other").optional(),
  state: Joi.string().allow(""),
  city: Joi.string().allow("")
});

router.post("/map", validate(mapSchema), mapAuthority);
router.get("/", validate(listSchema, "query"), listAuthorities);
router.get("/:id", getAuthorityById);

export default router;


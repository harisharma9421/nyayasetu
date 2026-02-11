import Joi from "joi";
import { ApiError } from "../utils/ApiError.js";

// Factory to create validation middleware per route
export const validate = (schema, property = "body") => {
  if (!schema || typeof schema.validate !== "function") {
    throw new Error("Invalid Joi schema provided");
  }

  return (req, res, next) => {
    const data = req[property];
    const { error, value } = schema.validate(data, {
      abortEarly: false,
      allowUnknown: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map((d) => ({
        message: d.message,
        path: d.path,
      }));
      return next(new ApiError(400, "Validation error", details));
    }

    req[property] = value;
    return next();
  };
};

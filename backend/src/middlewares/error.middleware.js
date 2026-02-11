import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let error = err;

  if (!(err instanceof ApiError)) {
    // Normalize unknown errors into ApiError without leaking internals
    error = new ApiError(500, "Something went wrong. Please try again later.");
    if (env.nodeEnv !== "production") {
      console.error("Unhandled Error:", err);
    }
  }

  const statusCode = error.statusCode || 500;

  return res.status(statusCode).json(
    ApiResponse.error(error.message, error.errorCode || "INTERNAL_ERROR", error.errors || [])
  );
};


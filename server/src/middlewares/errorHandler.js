import mongoose from "mongoose";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export function notFoundHandler(req, _res, next) {
  next(AppError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = 500;
  let code = "INTERNAL_ERROR";
  let message = "Something went wrong";
  let details;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    code = err.code;
    message = err.message;
    details = err.details;
  } else if (err instanceof ZodError) {
    statusCode = 400;
    code = "VALIDATION_ERROR";
    const fieldErrors = err.errors.map((e) => ({
      path: e.path.filter((p) => p !== "body" && p !== "query" && p !== "params").join("."),
      message: e.message,
    }));
    message = fieldErrors[0]?.message ?? "Invalid request data";
    details = fieldErrors;
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    code = "INVALID_ID";
    message = `Invalid ${err.path}`;
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    code = "VALIDATION_ERROR";
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  } else if (typeof err === "object" && err !== null && err.code === 11000) {
    statusCode = 409;
    code = "DUPLICATE_KEY";
    message = "A record with this value already exists";
  } else if (err instanceof Error) {
    message = env.NODE_ENV === "production" ? "Internal server error" : err.message;
  }

  if (statusCode >= 500 && env.NODE_ENV !== "test") {
    console.error("[ServerError]", err);
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
    },
  });
}

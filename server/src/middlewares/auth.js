import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export function authenticate(req, _res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw AppError.unauthorized("Please log in to continue");
  }

  const token = header.slice(7).trim();
  if (!token) {
    throw AppError.unauthorized("Please log in to continue");
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    req.user = { id: decoded.id, isAdmin: Boolean(decoded.isAdmin) };
    next();
  } catch {
    throw AppError.unauthorized("Session expired or invalid. Please log in again");
  }
}

export function requireAdmin(req, _res, next) {
  if (!req.user?.isAdmin) {
    throw AppError.forbidden("Admin access required");
  }
  next();
}

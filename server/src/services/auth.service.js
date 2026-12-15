import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/index.js";
import { AppError } from "../utils/AppError.js";

function signToken(user) {
  return jwt.sign({ id: user._id.toString(), isAdmin: user.isAdmin }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

function serializeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    isAdmin: user.isAdmin,
  };
}

export async function registerUser(input) {
  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw AppError.conflict("An account with this email already exists");
  }

  const hashedPassword = await bcrypt.hash(input.password, 12);
  const user = await User.create({
    name: input.name,
    email: input.email,
    password: hashedPassword,
  });

  return {
    token: signToken(user),
    user: serializeUser(user),
  };
}

export async function loginUser(input) {
  const user = await User.findOne({ email: input.email }).select("+password");
  if (!user) {
    throw AppError.badRequest("Invalid email or password");
  }

  const isValid = await bcrypt.compare(input.password, user.password);
  if (!isValid) {
    throw AppError.badRequest("Invalid email or password");
  }

  return {
    token: signToken(user),
    user: serializeUser(user),
  };
}

export async function getCurrentUser(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw AppError.unauthorized("User account no longer exists");
  }
  return serializeUser(user);
}

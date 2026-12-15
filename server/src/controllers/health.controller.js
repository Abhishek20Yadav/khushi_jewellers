import mongoose from "mongoose";
import { sendSuccess } from "../utils/apiResponse.js";

export function getHealth(_req, res) {
  const dbReady = mongoose.connection.readyState === 1;
  sendSuccess(res, {
    status: "ok",
    uptime: Math.round(process.uptime()),
    database: dbReady ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
}

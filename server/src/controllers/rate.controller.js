import * as rateService from "../services/rate.service.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getDailyRate = asyncHandler(async (_req, res) => {
  const rate = await rateService.getDailyRateBoard();
  sendSuccess(res, rate);
});

export const updateDailyRate = asyncHandler(async (req, res) => {
  const rate = await rateService.upsertDailyRateBoard(req.user.id, req.body);
  sendSuccess(res, rate, { message: "Daily gold & silver rate updated" });
});

import * as settingsService from "../services/settings.service.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getSettings = asyncHandler(async (_req, res) => {
  const settings = await settingsService.getShopSettings();
  sendSuccess(res, settings);
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.upsertShopSettings(req.user.id, req.body);
  sendSuccess(res, settings, { message: "Shop contact details updated" });
});

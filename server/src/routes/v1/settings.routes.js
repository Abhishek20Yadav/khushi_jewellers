import { Router } from "express";
import * as settingsController from "../../controllers/settings.controller.js";
import { authenticate, requireAdmin } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { updateShopSettingsSchema } from "../../validators/settings.validator.js";

const router = Router();

router.get("/", settingsController.getSettings);
router.put(
  "/",
  authenticate,
  requireAdmin,
  validate(updateShopSettingsSchema),
  settingsController.updateSettings
);

export default router;

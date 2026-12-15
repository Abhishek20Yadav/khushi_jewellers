import { Router } from "express";
import * as rateController from "../../controllers/rate.controller.js";
import { authenticate, requireAdmin } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { updateRateBoardSchema } from "../../validators/rate.validator.js";

const router = Router();

router.get("/daily", rateController.getDailyRate);
router.put(
  "/daily",
  authenticate,
  requireAdmin,
  validate(updateRateBoardSchema),
  rateController.updateDailyRate
);

export default router;

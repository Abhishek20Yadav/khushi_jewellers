import { Router } from "express";
import { authenticate, requireAdmin } from "../../middlewares/auth.js";
import {
  uploadSingleProductImage,
  uploadSingleRateImage,
} from "../../middlewares/upload.js";
import { AppError } from "../../utils/AppError.js";
import { sendSuccess } from "../../utils/apiResponse.js";

const router = Router();

function handleImageUpload(uploadMiddleware, urlPrefix) {
  return (req, res, next) => {
    uploadMiddleware(req, res, (err) => {
      if (err) {
        if (err.code === "LIMIT_FILE_SIZE") {
          next(AppError.badRequest("Image size must be 5 MB or less"));
          return;
        }
        next(err);
        return;
      }
      if (!req.file) {
        next(AppError.badRequest("Please select an image file to upload"));
        return;
      }
      sendSuccess(
        res,
        { url: `${urlPrefix}/${req.file.filename}` },
        { statusCode: 201, message: "Image uploaded successfully" }
      );
    });
  };
}

router.post(
  "/product-image",
  authenticate,
  requireAdmin,
  handleImageUpload(uploadSingleProductImage, "/uploads/products")
);

router.post(
  "/rate-image",
  authenticate,
  requireAdmin,
  handleImageUpload(uploadSingleRateImage, "/uploads/rates")
);

export default router;

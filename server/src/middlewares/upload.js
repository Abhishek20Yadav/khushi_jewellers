import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import multer from "multer";
import { AppError } from "../utils/AppError.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PRODUCT_UPLOAD_DIR = path.resolve(__dirname, "../../uploads/products");
export const RATE_UPLOAD_DIR = path.resolve(__dirname, "../../uploads/rates");

fs.mkdirSync(PRODUCT_UPLOAD_DIR, { recursive: true });
fs.mkdirSync(RATE_UPLOAD_DIR, { recursive: true });

const ALLOWED_MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

function createImageUpload(destinationDir) {
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(destinationDir, { recursive: true });
      cb(null, destinationDir);
    },
    filename: (_req, file, cb) => {
      const ext = ALLOWED_MIME_TO_EXT[file.mimetype] || ".jpg";
      const unique = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
      cb(null, unique);
    },
  });

  return multer({
    storage,
    limits: {
      fileSize: 5 * 1024 * 1024,
    },
    fileFilter: (_req, file, cb) => {
      if (!ALLOWED_MIME_TO_EXT[file.mimetype]) {
        cb(AppError.badRequest("Only JPG, PNG, WebP, or AVIF images are allowed"));
        return;
      }
      cb(null, true);
    },
  }).single("image");
}

export const uploadSingleProductImage = createImageUpload(PRODUCT_UPLOAD_DIR);
export const uploadSingleRateImage = createImageUpload(RATE_UPLOAD_DIR);

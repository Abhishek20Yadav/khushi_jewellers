import { Router } from "express";
import * as productController from "../../controllers/product.controller.js";
import { authenticate, requireAdmin } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import {
  createProductSchema,
  listProductsQuerySchema,
  productIdParamSchema,
  updateProductSchema,
} from "../../validators/product.validator.js";

const router = Router();

router.get("/", validate(listProductsQuerySchema), productController.listProducts);
router.get("/:id", validate(productIdParamSchema), productController.getProduct);

router.post(
  "/",
  authenticate,
  requireAdmin,
  validate(createProductSchema),
  productController.createProduct
);
router.put(
  "/:id",
  authenticate,
  requireAdmin,
  validate(updateProductSchema),
  productController.updateProduct
);
router.delete(
  "/:id",
  authenticate,
  requireAdmin,
  validate(productIdParamSchema),
  productController.deleteProduct
);

export default router;

import { Router } from "express";
import * as orderController from "../../controllers/order.controller.js";
import { authenticate, requireAdmin } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import {
  createOrderSchema,
  listOrdersQuerySchema,
  updateOrderStatusSchema,
} from "../../validators/order.validator.js";

const router = Router();

router.use(authenticate);

router.post("/", validate(createOrderSchema), orderController.createOrder);
router.get("/mine", orderController.getMyOrders);

router.get("/", requireAdmin, validate(listOrdersQuerySchema), orderController.listAllOrders);
router.patch(
  "/:id/status",
  requireAdmin,
  validate(updateOrderStatusSchema),
  orderController.updateOrderStatus
);

export default router;

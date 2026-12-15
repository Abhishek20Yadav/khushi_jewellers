import * as orderService from "../services/order.service.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.createOrder(req.user.id, req.body);
  sendSuccess(res, order, {
    statusCode: 201,
    message: "Order placed! We will call you shortly to confirm.",
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.listUserOrders(req.user.id);
  sendSuccess(res, orders);
});

export const listAllOrders = asyncHandler(async (req, res) => {
  const { status, page, limit } = req.query;
  const result = await orderService.listAllOrders({ status, page, limit });
  sendSuccess(
    res,
    { orders: result.items, summary: result.summary },
    { meta: result.meta }
  );
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrderStatus(req.params.id, req.body.status);
  sendSuccess(res, order, { message: `Order status updated to ${order.status}` });
});

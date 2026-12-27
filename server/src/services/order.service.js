import crypto from "node:crypto";
import { Order, Product } from "../models/index.js";
import { AppError } from "../utils/AppError.js";

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const code = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `KJ-${year}-${code}`;
}

async function rollbackStock(deducted) {
  for (const entry of deducted) {
    await Product.updateOne({ _id: entry.productId }, { $inc: { stock: entry.qty } });
  }
}

export async function createOrder(userId, input) {
  const qtyByProduct = new Map();
  for (const item of input.items) {
    const current = qtyByProduct.get(item.id) ?? 0;
    qtyByProduct.set(item.id, Math.min(current + item.qty, 10));
  }

  const deducted = [];
  const orderItems = [];

  try {
    for (const [productId, qty] of qtyByProduct.entries()) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );

      if (!updatedProduct) {
        const existing = await Product.findById(productId).select("name stock").lean();
        if (!existing) {
          throw AppError.badRequest("One or more items in your cart are no longer available");
        }
        throw AppError.badRequest(`${existing.name}: only ${existing.stock} left in stock`);
      }

      if (updatedProduct.price == null || updatedProduct.price <= 0) {
        deducted.push({ productId, qty });
        throw AppError.badRequest(
          `${updatedProduct.name}: price is to be decided. Please call Khushi Jewellers for pricing.`
        );
      }

      deducted.push({ productId, qty });
      orderItems.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        image: updatedProduct.image || "",
        icon: updatedProduct.icon,
        price: updatedProduct.price,
        qty,
      });
    }

    const total = orderItems.reduce((sum, item) => sum + item.price * item.qty, 0);

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: userId,
      items: orderItems,
      address: input.address,
      phone: input.phone,
      notes: input.notes,
      total,
      paymentMethod: "COD",
      status: "Placed",
    });

    return order.toJSON();
  } catch (err) {
    await rollbackStock(deducted);
    throw err;
  }
}

export async function listUserOrders(userId) {
  return Order.find({ user: userId }).sort({ createdAt: -1 }).lean();
}

export async function listAllOrders(params) {
  const filter = {};
  if (params.status) {
    filter.status = params.status;
  }

  const skip = (params.page - 1) * params.limit;

  const [items, total, revenueAgg] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(params.limit)
      .lean(),
    Order.countDocuments(filter),
    Order.aggregate([
      { $match: { status: { $ne: "Cancelled" } } },
      { $group: { _id: null, revenue: { $sum: "$total" }, count: { $sum: 1 } } },
    ]),
  ]);

  return {
    items,
    summary: {
      totalRevenue: revenueAgg[0]?.revenue ?? 0,
      activeOrders: revenueAgg[0]?.count ?? 0,
    },
    meta: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / params.limit)),
    },
  };
}

export async function updateOrderStatus(orderId, nextStatus) {
  const order = await Order.findById(orderId);
  if (!order) {
    throw AppError.notFound("Order not found");
  }

  const prevStatus = order.status;
  if (prevStatus === nextStatus) {
    return order.toJSON();
  }

  if (prevStatus === "Cancelled" && nextStatus !== "Cancelled") {
    throw AppError.badRequest("Cancelled orders cannot be reopened");
  }

  if (nextStatus === "Cancelled" && prevStatus !== "Cancelled") {
    for (const item of order.items) {
      await Product.updateOne({ _id: item.product }, { $inc: { stock: item.qty } });
    }
  }

  order.status = nextStatus;
  await order.save();
  return order.toJSON();
}

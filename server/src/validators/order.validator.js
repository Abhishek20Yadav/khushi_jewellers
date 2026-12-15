import { z } from "zod";
import { ORDER_STATUSES } from "../models/Order.js";

const objectIdRegex = /^[a-fA-F0-9]{24}$/;

export const createOrderSchema = z.object({
  body: z.object({
    items: z
      .array(
        z.object({
          id: z.string().regex(objectIdRegex, "Invalid product ID in cart"),
          qty: z.coerce.number().int().min(1).max(10),
        })
      )
      .min(1, "Your cart is empty")
      .max(25, "Maximum 25 distinct items per order"),
    address: z.string().trim().min(6, "Please enter a complete delivery address").max(400),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9+\-\s]{10,15}$/, "Enter a valid 10-digit mobile number"),
    notes: z.string().trim().max(300).optional(),
  }),
});

export const updateOrderStatusSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, "Invalid order ID"),
  }),
  body: z.object({
    status: z.enum(ORDER_STATUSES),
  }),
});

export const listOrdersQuerySchema = z.object({
  query: z.object({
    status: z.enum(ORDER_STATUSES).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(50),
  }),
});

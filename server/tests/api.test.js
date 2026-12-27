import jwt from "jsonwebtoken";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { env } from "../src/config/env.js";
import * as orderService from "../src/services/order.service.js";
import * as productService from "../src/services/product.service.js";
import * as rateService from "../src/services/rate.service.js";
import * as settingsService from "../src/services/settings.service.js";
import { AppError } from "../src/utils/AppError.js";

const app = createApp();

function makeToken(payload) {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "1h" });
}

describe("Khushi Jewellers API v1", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("GET /api/health returns service health payload", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("ok");
  });

  it("GET /api/v1/unknown returns structured 404 JSON error", async () => {
    const res = await request(app).get("/api/v1/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "Route not found: GET /api/v1/does-not-exist",
      },
    });
  });

  it("POST /api/v1/auth/register rejects invalid payload via Zod", async () => {
    const res = await request(app).post("/api/v1/auth/register").send({
      name: "A",
      email: "invalid-email",
      password: "123",
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("GET /api/v1/products returns paginated products and category counts", async () => {
    vi.spyOn(productService, "listProducts").mockResolvedValue({
      items: [
        {
          _id: "507f1f77bcf86cd799439011",
          name: "Kundan Bridal Necklace Set",
          slug: "kundan-bridal-necklace-set-1",
          category: "Jewellery",
          type: "Necklace",
          price: 4999,
          mrp: 6500,
          icon: "📿",
          description: "Quality checked",
          stock: 50,
          featured: true,
        },
      ],
      categories: [{ type: "Necklace", count: 1 }],
      meta: { page: 1, limit: 50, total: 1, totalPages: 1 },
    });

    const res = await request(app).get("/api/v1/products?type=Necklace");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.products).toHaveLength(1);
    expect(res.body.data.categories).toEqual([{ type: "Necklace", count: 1 }]);
    expect(res.body.meta.total).toBe(1);
  });

  it("GET /api/v1/products/:id rejects malformed Mongo ObjectId", async () => {
    const res = await request(app).get("/api/v1/products/not-an-object-id");
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("POST /api/v1/products blocks unauthenticated and non-admin requests", async () => {
    const unauthRes = await request(app).post("/api/v1/products").send({
      name: "Test Ring",
      type: "Rings",
      price: 500,
    });
    expect(unauthRes.status).toBe(401);

    const customerToken = makeToken({ id: "507f1f77bcf86cd799439012", isAdmin: false });
    const forbiddenRes = await request(app)
      .post("/api/v1/products")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        name: "Test Ring",
        type: "Rings",
        price: 500,
      });
    expect(forbiddenRes.status).toBe(403);
    expect(forbiddenRes.body.error.code).toBe("FORBIDDEN");
  });

  it("POST /api/v1/orders validates cart items and creates order for authenticated customer", async () => {
    const customerToken = makeToken({ id: "507f1f77bcf86cd799439012", isAdmin: false });

    const invalidRes = await request(app)
      .post("/api/v1/orders")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ items: [], address: "Short", phone: "123" });
    expect(invalidRes.status).toBe(400);

    vi.spyOn(orderService, "createOrder").mockResolvedValue({
      _id: "507f1f77bcf86cd799439099",
      orderNumber: "KJ-2026-ABC123",
      total: 999,
      status: "Placed",
      paymentMethod: "COD",
    });

    const validRes = await request(app)
      .post("/api/v1/orders")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        items: [{ id: "507f1f77bcf86cd799439011", qty: 1 }],
        address: "Semri Sareni Road, Maharanigunj, Raebareli 229001",
        phone: "9876543210",
      });

    expect(validRes.status).toBe(201);
    expect(validRes.body.success).toBe(true);
    expect(validRes.body.data.orderNumber).toBe("KJ-2026-ABC123");
  });

  it("PATCH /api/v1/orders/:id/status propagates AppError cleanly", async () => {
    const adminToken = makeToken({ id: "507f1f77bcf86cd799439001", isAdmin: true });
    vi.spyOn(orderService, "updateOrderStatus").mockRejectedValue(
      AppError.notFound("Order not found")
    );

    const res = await request(app)
      .patch("/api/v1/orders/507f1f77bcf86cd799439099/status")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "Confirmed" });

    expect(res.status).toBe(404);
    expect(res.body.error.message).toBe("Order not found");
  });

  it("POST /api/v1/uploads/product-image requires admin auth and image file", async () => {
    const unauthRes = await request(app).post("/api/v1/uploads/product-image");
    expect(unauthRes.status).toBe(401);

    const adminToken = makeToken({ id: "507f1f77bcf86cd799439001", isAdmin: true });
    const missingFileRes = await request(app)
      .post("/api/v1/uploads/product-image")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(missingFileRes.status).toBe(400);
  });

  it("GET & PUT /api/v1/rates/daily returns and updates daily gold/silver rate", async () => {
    vi.spyOn(rateService, "getDailyRateBoard").mockResolvedValue({
      title: "आज का सोना-चाँदी भाव",
      imageUrl: "/uploads/rates/sample.jpg",
      isActive: true,
    });

    const getRes = await request(app).get("/api/v1/rates/daily");
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.imageUrl).toBe("/uploads/rates/sample.jpg");

    const unauthPut = await request(app)
      .put("/api/v1/rates/daily")
      .send({ imageUrl: "/uploads/rates/sample.jpg" });
    expect(unauthPut.status).toBe(401);

    const adminToken = makeToken({ id: "507f1f77bcf86cd799439001", isAdmin: true });
    vi.spyOn(rateService, "upsertDailyRateBoard").mockResolvedValue({
      title: "Live Rate With 3% GST",
      imageUrl: "/uploads/rates/today.jpg",
      goldRate: "129578",
      silverRate: "152861",
      isActive: true,
    });

    const adminPut = await request(app)
      .put("/api/v1/rates/daily")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Live Rate With 3% GST",
        imageUrl: "/uploads/rates/today.jpg",
        goldRate: "129578",
        silverRate: "152861",
        isActive: true,
      });

    expect(adminPut.status).toBe(200);
    expect(adminPut.body.data.goldRate).toBe("129578");
  });

  it("GET & PUT /api/v1/settings returns and updates shop contact details", async () => {
    vi.spyOn(settingsService, "getShopSettings").mockResolvedValue({
      ownerName: "प्रो. विकास सोनी जी",
      phone: "9876543210",
      whatsapp: "9876543210",
      timings: "सुबह 10:00 – रात 8:00 बजे तक",
    });

    const getRes = await request(app).get("/api/v1/settings");
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.phone).toBe("9876543210");

    const unauthPut = await request(app)
      .put("/api/v1/settings")
      .send({ phone: "9876543210" });
    expect(unauthPut.status).toBe(401);

    const adminToken = makeToken({ id: "507f1f77bcf86cd799439001", isAdmin: true });
    vi.spyOn(settingsService, "upsertShopSettings").mockResolvedValue({
      ownerName: "प्रो. विकास सोनी जी",
      phone: "9876543210",
      whatsapp: "9876543210",
      timings: "10 AM – 8 PM",
    });

    const adminPut = await request(app)
      .put("/api/v1/settings")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ phone: "9876543210", timings: "10 AM – 8 PM" });

    expect(adminPut.status).toBe(200);
    expect(adminPut.body.data.phone).toBe("9876543210");
  });

  it("POST /api/v1/products/bulk-delete removes multiple selected products for admin", async () => {
    const unauthRes = await request(app)
      .post("/api/v1/products/bulk-delete")
      .send({ ids: ["507f1f77bcf86cd799439011"] });
    expect(unauthRes.status).toBe(401);

    const adminToken = makeToken({ id: "507f1f77bcf86cd799439001", isAdmin: true });
    const invalidRes = await request(app)
      .post("/api/v1/products/bulk-delete")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ids: [] });
    expect(invalidRes.status).toBe(400);

    vi.spyOn(productService, "bulkDeleteProducts").mockResolvedValue({
      deletedCount: 2,
      ids: ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"],
    });

    const validRes = await request(app)
      .post("/api/v1/products/bulk-delete")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ids: ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"],
      });

    expect(validRes.status).toBe(200);
    expect(validRes.body.data.deletedCount).toBe(2);
  });
});

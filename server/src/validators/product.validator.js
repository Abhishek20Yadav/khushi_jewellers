import { z } from "zod";

const objectIdRegex = /^[a-fA-F0-9]{24}$/;

export const productIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, "Invalid product ID"),
  }),
});

export const listProductsQuerySchema = z.object({
  query: z.object({
    type: z.string().trim().optional(),
    q: z.string().trim().max(100).optional(),
    sort: z.enum(["featured", "price_asc", "price_desc", "newest"]).optional().default("featured"),
    featured: z
      .enum(["true", "false"])
      .optional()
      .transform((val) => (val === undefined ? undefined : val === "true")),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(50),
  }),
});

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, "Product name is required").max(140),
    category: z.enum(["Jewellery"]).default("Jewellery"),
    type: z.string().trim().min(2, "Jewellery type is required").max(60),
    price: z.preprocess(
      (val) => (val === "" || val === undefined || val === null ? null : Number(val)),
      z.number().min(0, "Price cannot be negative").nullable().optional()
    ),
    mrp: z.preprocess(
      (val) => (val === "" || val === undefined || val === null ? null : Number(val)),
      z.number().min(0).nullable().optional()
    ),
    priceMin: z.preprocess(
      (val) => (val === "" || val === undefined || val === null ? null : Number(val)),
      z.number().min(0, "Minimum price cannot be negative").nullable().optional()
    ),
    priceMax: z.preprocess(
      (val) => (val === "" || val === undefined || val === null ? null : Number(val)),
      z.number().min(0, "Maximum price cannot be negative").nullable().optional()
    ),
    priceText: z.string().trim().max(80).optional().default(""),
    image: z.string().trim().max(500).optional().default(""),
    icon: z.string().trim().max(16).optional().default("💍"),
    description: z.string().trim().max(1000).default(""),
    stock: z.coerce.number().int().min(0, "Stock cannot be negative").default(50),
    featured: z.boolean().default(false),
  }),
});

export const updateProductSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, "Invalid product ID"),
  }),
  body: createProductSchema.shape.body.partial(),
});

export const bulkDeleteProductsSchema = z.object({
  body: z.object({
    ids: z
      .array(z.string().regex(objectIdRegex, "Invalid product ID"))
      .min(1, "Select at least one product to delete")
      .max(100, "Cannot delete more than 100 products at once"),
  }),
});

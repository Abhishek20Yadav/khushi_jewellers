import { Product } from "../models/index.js";
import { AppError } from "../utils/AppError.js";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const SORT_MAP = {
  featured: { featured: -1, createdAt: -1 },
  price_asc: { price: 1, featured: -1 },
  price_desc: { price: -1, featured: -1 },
  newest: { createdAt: -1 },
};

export async function listProducts(query) {
  const filter = {};

  if (query.type) {
    filter.type = query.type;
  }
  if (query.featured !== undefined) {
    filter.featured = query.featured;
  }
  if (query.q) {
    const regex = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ name: regex }, { type: regex }, { description: regex }];
  }

  const skip = (query.page - 1) * query.limit;
  const sort = SORT_MAP[query.sort] ?? SORT_MAP.featured;

  const [items, total, typeCounts] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(query.limit).lean(),
    Product.countDocuments(filter),
    Product.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const categories = typeCounts.map((entry) => ({
    type: entry._id,
    count: entry.count,
  }));

  return {
    items,
    categories,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
}

export async function getProductById(id) {
  const product = await Product.findById(id).lean();
  if (!product) {
    throw AppError.notFound("Product not found");
  }
  return product;
}

export async function createProduct(input) {
  const isTbd =
    input.price === null ||
    input.price === undefined ||
    input.price <= 0 ||
    (input.priceText && /to be decided/i.test(input.priceText));

  const payload = isTbd
    ? {
        ...input,
        price: null,
        mrp: null,
        priceText: input.priceText || "To be decided",
      }
    : {
        ...input,
        priceText: "",
        mrp:
          input.mrp && input.mrp >= input.price
            ? input.mrp
            : Math.round((input.price * 1.3) / 10) * 10,
      };

  const product = await Product.create(payload);
  return product.toJSON();
}

export async function updateProduct(id, input) {
  const existing = await Product.findById(id);
  if (!existing) {
    throw AppError.notFound("Product not found");
  }

  Object.assign(existing, input);
  if (
    existing.price === null ||
    existing.price === undefined ||
    existing.price <= 0 ||
    (input.priceText && /to be decided/i.test(input.priceText))
  ) {
    existing.price = null;
    existing.mrp = null;
    existing.priceText = input.priceText || existing.priceText || "To be decided";
  } else if (
    input.price !== undefined &&
    input.mrp === undefined &&
    (!existing.mrp || existing.mrp < existing.price)
  ) {
    existing.priceText = "";
    existing.mrp = Math.round((existing.price * 1.3) / 10) * 10;
  }

  await existing.save();
  return existing.toJSON();
}

export async function deleteProduct(id) {
  const deleted = await Product.findByIdAndDelete(id);
  if (!deleted) {
    throw AppError.notFound("Product not found");
  }
  return { id };
}

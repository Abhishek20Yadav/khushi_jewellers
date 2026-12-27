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

function normalizePricing(input, existing = null) {
  const rawMin = input.priceMin !== undefined ? input.priceMin : existing?.priceMin;
  const rawMax = input.priceMax !== undefined ? input.priceMax : existing?.priceMax;
  const rawPrice = input.price !== undefined ? input.price : existing?.price;
  const rawMrp = input.mrp !== undefined ? input.mrp : existing?.mrp;

  const hasMin = rawMin != null && rawMin > 0;
  const hasMax = rawMax != null && rawMax > 0;

  if (hasMin || hasMax) {
    let min = hasMin ? Number(rawMin) : null;
    let max = hasMax ? Number(rawMax) : null;
    if (min != null && max != null && min > max) {
      [min, max] = [max, min];
    }
    return { price: null, mrp: null, priceMin: min, priceMax: max, priceText: "" };
  }

  const isTbd =
    rawPrice === null ||
    rawPrice === undefined ||
    rawPrice <= 0 ||
    (input.priceText && /to be decided/i.test(input.priceText));

  if (isTbd) {
    return {
      price: null,
      mrp: null,
      priceMin: null,
      priceMax: null,
      priceText: input.priceText || existing?.priceText || "To be decided",
    };
  }

  const price = Number(rawPrice);
  const mrp = rawMrp && rawMrp >= price ? Number(rawMrp) : Math.round((price * 1.3) / 10) * 10;
  return { price, mrp, priceMin: null, priceMax: null, priceText: "" };
}

export async function createProduct(input) {
  const pricing = normalizePricing(input);
  const product = await Product.create({
    ...input,
    ...pricing,
  });
  return product.toJSON();
}

export async function updateProduct(id, input) {
  const existing = await Product.findById(id);
  if (!existing) {
    throw AppError.notFound("Product not found");
  }

  Object.assign(existing, input);
  Object.assign(existing, normalizePricing(input, existing));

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

export async function bulkDeleteProducts(ids) {
  const uniqueIds = Array.from(new Set(ids));
  const result = await Product.deleteMany({ _id: { $in: uniqueIds } });
  return { deletedCount: result.deletedCount ?? 0, ids: uniqueIds };
}

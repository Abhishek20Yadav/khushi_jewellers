import bcrypt from "bcryptjs";
import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { env } from "../config/env.js";
import { Product, User } from "../models/index.js";
import { PHOTO_PRODUCTS } from "./photoProducts.js";

const JEWELLERY_CATALOGUE = {
  Necklace: [
    ["Kundan Bridal Necklace Set", 4999, "📿"],
    ["Gold Plated Temple Necklace", 2499, "📿"],
    ["Pearl Layered Necklace", 1299, "📿"],
    ["Choker Necklace Set", 1799, "📿"],
    ["Oxidised Silver Necklace", 899, "📿"],
    ["American Diamond Necklace", 2199, "📿"],
  ],
  Earrings: [
    ["Jhumka Gold Plated", 799, "✨"],
    ["Chandbali Earrings", 999, "✨"],
    ["Pearl Drop Studs", 349, "✨"],
    ["American Diamond Studs", 499, "✨"],
    ["Oxidised Silver Jhumkas", 399, "✨"],
    ["Kundan Danglers", 699, "✨"],
  ],
  Bangles: [
    ["Gold Plated Bangle Set (6)", 1199, "⭕"],
    ["Kundan Bangles Pair", 1499, "⭕"],
    ["Glass Bangles Box (24)", 299, "⭕"],
    ["Lac Bangles Pair", 449, "⭕"],
    ["Silver Kada", 1899, "⭕"],
  ],
  Rings: [
    ["Solitaire Look Ring", 599, "💍"],
    ["Adjustable Floral Ring", 249, "💍"],
    ["Couple Ring Set", 899, "💍"],
    ["Gold Plated Band", 399, "💍"],
    ["Statement Cocktail Ring", 549, "💍"],
  ],
  Mangalsutra: [
    ["Short Diamond Mangalsutra", 1999, "🪷"],
    ["Long Traditional Mangalsutra", 2499, "🪷"],
    ["Mangalsutra Bracelet", 999, "🪷"],
  ],
  Anklets: [
    ["Silver Payal Pair", 1299, "🔔"],
    ["Ghungroo Anklets", 449, "🔔"],
    ["Beaded Anklet", 199, "🔔"],
  ],
  "Maang Tikka & Nose Pin": [
    ["Kundan Maang Tikka", 599, "👑"],
    ["Pearl Matha Patti", 899, "👑"],
    ["Diamond Nose Pin", 199, "👑"],
    ["Nath (Bridal Nose Ring)", 1099, "👑"],
  ],
  "Chains & Pendants": [
    ["Gold Plated Chain 20in", 1499, "⛓️"],
    ["Silver Chain 18in", 1199, "⛓️"],
    ["Om Pendant", 349, "⛓️"],
    ["Heart Pendant with Chain", 549, "⛓️"],
    ["Initial Letter Pendant", 399, "⛓️"],
  ],
  Bracelets: [
    ["Charm Bracelet", 499, "🪢"],
    ["Kundan Hathphool", 1299, "🪢"],
    ["Evil Eye Bracelet", 249, "🪢"],
  ],
  "Bridal Sets": [
    ["Complete Bridal Jewellery Set", 8999, "👰"],
    ["Polki Bridal Set", 6999, "👰"],
    ["Engagement Gift Set", 2999, "👰"],
  ],
};

const CATEGORY_IMAGES = {
  Necklace: "/images/jewellery/necklace.svg",
  Earrings: "/images/jewellery/earrings.svg",
  Bangles: "/images/jewellery/bangles.svg",
  Rings: "/images/jewellery/rings.svg",
  Mangalsutra: "/images/jewellery/mangalsutra.svg",
  Anklets: "/images/jewellery/anklets.svg",
  "Maang Tikka & Nose Pin": "/images/jewellery/tikka.svg",
  "Chains & Pendants": "/images/jewellery/chains.svg",
  Bracelets: "/images/jewellery/bracelets.svg",
  "Bridal Sets": "/images/jewellery/bridal.svg",
};

function toSlug(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function seed() {
  await connectDatabase();

  const catalogRows = Object.entries(JEWELLERY_CATALOGUE).flatMap(([type, items]) =>
    items.map(([name, price, icon], index) => ({
      name,
      slug: `${toSlug(name)}-${index + 1}`,
      category: "Jewellery",
      type,
      price,
      mrp: Math.round((price * 1.3) / 10) * 10,
      priceText: "",
      image: CATEGORY_IMAGES[type] || "/images/jewellery/bridal.svg",
      icon,
      featured: false,
      stock: 50,
      description: `${name} from Khushi Jewellers. Quality checked, gift-ready packing.`,
    }))
  );

  const rows = [...PHOTO_PRODUCTS, ...catalogRows];

  await Product.deleteMany({});
  await Product.insertMany(rows);
  console.log(
    `Seeded ${rows.length} jewellery products (${PHOTO_PRODUCTS.length} with photos, price: To be decided).`
  );

  if (env.ADMIN_EMAIL && env.ADMIN_PASSWORD) {
    const hashedPassword = await bcrypt.hash(env.ADMIN_PASSWORD, 12);
    await User.findOneAndUpdate(
      { email: env.ADMIN_EMAIL.toLowerCase() },
      {
        $set: {
          name: "Vikash Soni (Admin)",
          email: env.ADMIN_EMAIL.toLowerCase(),
          password: hashedPassword,
          isAdmin: true,
        },
      },
      { upsert: true, new: true }
    );
    console.log(`Admin ready: ${env.ADMIN_EMAIL}`);
  } else {
    console.log("ADMIN_EMAIL / ADMIN_PASSWORD not set in .env, skipping admin seed.");
  }

  await disconnectDatabase();
}

seed().catch(async (err) => {
  console.error("Seed failed:", err);
  await disconnectDatabase();
  process.exit(1);
});

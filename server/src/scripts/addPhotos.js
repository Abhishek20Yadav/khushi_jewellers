import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { Product } from "../models/index.js";
import { PHOTO_PRODUCTS } from "./photoProducts.js";

async function addPhotos() {
  await connectDatabase();

  let added = 0;
  let updated = 0;

  for (const product of PHOTO_PRODUCTS) {
    const res = await Product.updateOne(
      { image: product.image },
      { $set: product },
      { upsert: true }
    );
    if (res.upsertedCount > 0) added += 1;
    else updated += 1;
  }

  console.log(`Photo products synced: ${added} added, ${updated} updated.`);
  await disconnectDatabase();
}

addPhotos().catch(async (err) => {
  console.error("Add photos failed:", err);
  await disconnectDatabase();
  process.exit(1);
});

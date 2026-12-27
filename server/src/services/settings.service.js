import { ShopSetting } from "../models/index.js";

const DEFAULT_SETTINGS = {
  ownerName: "प्रो. विकास सोनी जी",
  phone: "",
  whatsapp: "",
  timings: "सुबह 10:00 – रात 8:00 बजे तक",
  address: "सेमरी सरेनी रोड, महरानीगंज, रायबरेली",
};

export async function getShopSettings() {
  const doc = await ShopSetting.findOne({ key: "shop_contact" }).lean();
  return doc || DEFAULT_SETTINGS;
}

export async function upsertShopSettings(userId, input) {
  const updated = await ShopSetting.findOneAndUpdate(
    { key: "shop_contact" },
    {
      $set: {
        ownerName: input.ownerName || DEFAULT_SETTINGS.ownerName,
        phone: input.phone || "",
        whatsapp: input.whatsapp || "",
        timings: input.timings || DEFAULT_SETTINGS.timings,
        address: input.address || DEFAULT_SETTINGS.address,
        updatedBy: userId,
      },
    },
    { upsert: true, new: true }
  );
  return updated.toJSON();
}

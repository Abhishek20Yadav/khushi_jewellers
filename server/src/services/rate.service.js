import { RateBoard } from "../models/index.js";

export async function getDailyRateBoard() {
  return RateBoard.findOne({ key: "daily_rate" }).lean();
}

export async function upsertDailyRateBoard(userId, input) {
  const updated = await RateBoard.findOneAndUpdate(
    { key: "daily_rate" },
    {
      $set: {
        title: input.title || "आज का सोना-चाँदी भाव",
        imageUrl: input.imageUrl || "",
        goldRate: input.goldRate || "",
        goldLabel: input.goldLabel || "",
        goldLow: input.goldLow || "",
        goldHigh: input.goldHigh || "",
        silverRate: input.silverRate || "",
        silverLabel: input.silverLabel || "",
        silverLow: input.silverLow || "",
        silverHigh: input.silverHigh || "",
        rateDate: input.rateDate || "",
        note: input.note || "",
        isActive: input.isActive ?? true,
        updatedBy: userId,
      },
    },
    { upsert: true, new: true }
  );

  return updated.toJSON();
}

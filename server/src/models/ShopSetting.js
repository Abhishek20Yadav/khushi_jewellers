import mongoose, { Schema } from "mongoose";

const shopSettingSchema = new Schema(
  {
    key: {
      type: String,
      default: "shop_contact",
      unique: true,
    },
    ownerName: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "प्रो. विकास सोनी जी",
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 20,
      default: "",
    },
    whatsapp: {
      type: String,
      trim: true,
      maxlength: 20,
      default: "",
    },
    timings: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "सुबह 10:00 – रात 8:00 बजे तक",
    },
    address: {
      type: String,
      trim: true,
      maxlength: 240,
      default: "सेमरी सरेनी रोड, महरानीगंज, रायबरेली",
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const ShopSetting = mongoose.model("ShopSetting", shopSettingSchema);

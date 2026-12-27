import mongoose, { Schema } from "mongoose";

const rateBoardSchema = new Schema(
  {
    key: {
      type: String,
      default: "daily_rate",
      unique: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "आज का सोना-चाँदी भाव",
    },
    imageUrl: {
      type: String,
      trim: true,
      default: "",
    },
    goldRate: {
      type: String,
      trim: true,
      maxlength: 60,
      default: "",
    },
    goldLabel: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "",
    },
    goldLow: {
      type: String,
      trim: true,
      maxlength: 40,
      default: "",
    },
    goldHigh: {
      type: String,
      trim: true,
      maxlength: 40,
      default: "",
    },
    silverRate: {
      type: String,
      trim: true,
      maxlength: 60,
      default: "",
    },
    silverLabel: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "",
    },
    silverLow: {
      type: String,
      trim: true,
      maxlength: 40,
      default: "",
    },
    silverHigh: {
      type: String,
      trim: true,
      maxlength: 40,
      default: "",
    },
    rateDate: {
      type: String,
      trim: true,
      maxlength: 60,
      default: "",
    },
    note: {
      type: String,
      trim: true,
      maxlength: 240,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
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

export const RateBoard = mongoose.model("RateBoard", rateBoardSchema);

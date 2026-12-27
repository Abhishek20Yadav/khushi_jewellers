import mongoose, { Schema } from "mongoose";

function toSlug(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      unique: true,
      trim: true,
      lowercase: true,
    },
    category: {
      type: String,
      enum: ["Jewellery"],
      default: "Jewellery",
    },
    type: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    price: {
      type: Number,
      default: null,
      min: 0,
    },
    mrp: {
      type: Number,
      default: null,
      min: 0,
    },
    priceText: {
      type: String,
      default: "",
      trim: true,
      maxlength: 80,
    },
    image: {
      type: String,
      default: "",
      trim: true,
    },
    icon: {
      type: String,
      default: "💍",
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },
    stock: {
      type: Number,
      default: 50,
      min: 0,
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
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

productSchema.index({ name: "text", type: "text", description: "text" });
productSchema.index({ featured: -1, createdAt: -1 });

productSchema.pre("validate", function (next) {
  if (!this.slug && this.name) {
    const suffix = this._id ? this._id.toString().slice(-4) : Math.random().toString(36).slice(2, 6);
    this.slug = `${toSlug(this.name)}-${suffix}`;
  }
  if (this.price == null || this.price <= 0) {
    this.price = null;
    this.mrp = null;
    if (!this.priceText) {
      this.priceText = "To be decided";
    }
  } else {
    this.priceText = "";
    if (!this.mrp || this.mrp < this.price) {
      this.mrp = Math.round((this.price * 1.3) / 10) * 10;
    }
  }
  next();
});

export const Product = mongoose.model("Product", productSchema);

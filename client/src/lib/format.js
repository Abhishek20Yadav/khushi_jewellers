export function formatINR(amount) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

export function parseNumericRate(value) {
  if (value === null || value === undefined) return null;
  const cleaned = String(value).replace(/[^0-9.]/g, "");
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? num : null;
}

export function formatRateDisplay(value) {
  const num = parseNumericRate(value);
  if (num != null && /^\s*₹?\s*[\d,]+(\.\d+)?\s*$/.test(String(value))) {
    return formatINR(Math.round(num));
  }
  return String(value || "").trim();
}

export function isPriceRange(product) {
  if (!product) return false;
  return (
    (product.priceMin != null && Number(product.priceMin) > 0) ||
    (product.priceMax != null && Number(product.priceMax) > 0)
  );
}

export function isPriceTBD(product) {
  if (!product) return true;
  if (isPriceRange(product)) return false;
  return (
    product.price === null ||
    product.price === undefined ||
    product.price === "" ||
    Number(product.price) <= 0
  );
}

export function isNonFixedPrice(product) {
  return isPriceRange(product) || isPriceTBD(product);
}

export function formatProductPrice(product, lang = "hi") {
  if (isPriceRange(product)) {
    const min = product.priceMin != null && Number(product.priceMin) > 0 ? Number(product.priceMin) : null;
    const max = product.priceMax != null && Number(product.priceMax) > 0 ? Number(product.priceMax) : null;
    if (min != null && max != null) {
      if (min === max) return formatINR(min);
      return `${formatINR(min)} – ${formatINR(max)}`;
    }
    if (min != null) {
      return lang === "hi" ? `${formatINR(min)} से शुरू` : `From ${formatINR(min)}`;
    }
    return lang === "hi" ? `${formatINR(max)} तक` : `Up to ${formatINR(max)}`;
  }
  if (isPriceTBD(product)) {
    return lang === "hi" ? "कीमत: तय होना बाकी" : `Price: ${product?.priceText || "To be decided"}`;
  }
  return formatINR(product.price);
}

export function getDiscountPercent(price, mrp) {
  if (price == null || price <= 0 || !mrp || mrp <= price) return 0;
  return Math.round((1 - price / mrp) * 100);
}

export function formatDateIN(dateString, withTime = false) {
  const date = new Date(dateString);
  return withTime
    ? date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : date.toLocaleDateString("en-IN", { dateStyle: "medium" });
}

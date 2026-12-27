export function formatINR(amount) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

export function isPriceTBD(product) {
  return (
    !product ||
    product.price === null ||
    product.price === undefined ||
    product.price === "" ||
    Number(product.price) <= 0
  );
}

export function formatProductPrice(product) {
  if (isPriceTBD(product)) {
    return `Price: ${product?.priceText || "To be decided"}`;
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

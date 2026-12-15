const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

const CATEGORY_IMAGE_MAP = {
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

export const DEFAULT_JEWELLERY_IMAGE = "/images/jewellery/bridal.svg";

export function getFallbackProductImage(type) {
  return CATEGORY_IMAGE_MAP[type] || DEFAULT_JEWELLERY_IMAGE;
}

export function resolveProductImageUrl(image, type) {
  const trimmed = (image || "").trim();
  if (!trimmed) {
    return getFallbackProductImage(type);
  }
  if (/^(https?:|data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith("/uploads/") && API_BASE) {
    return `${API_BASE}${trimmed}`;
  }
  return trimmed;
}

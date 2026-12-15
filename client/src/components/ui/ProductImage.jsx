import { useState } from "react";
import { getFallbackProductImage, resolveProductImageUrl } from "@/lib/images";

export function ProductImage({
  image,
  type,
  alt,
  className = "h-full w-full object-cover",
}) {
  const [failedSrc, setFailedSrc] = useState("");
  const primarySrc = resolveProductImageUrl(image, type);
  const fallbackSrc = getFallbackProductImage(type);
  const src = failedSrc === primarySrc ? fallbackSrc : primarySrc;

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (src !== fallbackSrc) {
          setFailedSrc(primarySrc);
        }
      }}
      className={className}
    />
  );
}

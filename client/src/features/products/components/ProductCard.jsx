import { ShoppingBag, Star, ZoomIn } from "lucide-react";
import { ProductImage } from "@/components/ui/ProductImage";
import {
  formatINR,
  formatProductPrice,
  getDiscountPercent,
  isNonFixedPrice,
  isPriceRange,
} from "@/lib/format";
import { formatTemplate, useTranslation } from "@/lib/i18n";
import { useCartStore } from "@/stores/useCartStore";

export function ProductCard({ product, onQuickView }) {
  const addItem = useCartStore((s) => s.addItem);
  const { lang, t, categoryLabel } = useTranslation();
  const isRange = isPriceRange(product);
  const nonFixed = isNonFixedPrice(product);
  const discount = getDiscountPercent(product.price, product.mrp);
  const outOfStock = product.stock < 1;
  const isRealPhoto = Boolean(product.image && !product.image.endsWith(".svg"));

  return (
    <article className="group flex flex-col rounded-2xl border border-line bg-white p-2.5 transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-wine/10 sm:p-3">
      <button
        type="button"
        onClick={() => onQuickView(product)}
        className="relative aspect-square w-full overflow-hidden rounded-xl border border-line/50 bg-[#fff8f0]"
        aria-label={formatTemplate(t.product.viewFullPhoto + ": {name}", { name: product.name })}
      >
        <ProductImage
          image={product.image}
          type={product.type}
          alt={product.name}
          className={`h-full w-full transition duration-300 group-hover:scale-105 ${
            isRealPhoto ? "object-contain p-1" : "object-cover"
          }`}
        />
        {discount > 0 && (
          <span className="absolute top-2 left-2 rounded-full bg-emerald-700 px-2 py-0.5 text-[11px] font-semibold text-white shadow-xs">
            {formatTemplate(t.product.off, { percent: discount })}
          </span>
        )}
        {isRange && (
          <span className="absolute top-2 left-2 rounded-full bg-wine/90 px-2 py-0.5 text-[10px] font-semibold text-white shadow-xs">
            {t.product.priceRangeBadge}
          </span>
        )}
        {product.featured && (
          <span className="absolute top-2 right-2 inline-flex items-center gap-0.5 rounded-full bg-gold px-2 py-0.5 text-[10px] font-semibold text-ink shadow-xs">
            <Star className="h-2.5 w-2.5 fill-ink" /> {t.product.bestseller}
          </span>
        )}
        <span className="absolute right-2 bottom-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white opacity-90 transition group-hover:bg-wine group-hover:opacity-100">
          <ZoomIn className="h-3.5 w-3.5" />
        </span>
      </button>

      <div className="mt-2.5 flex flex-1 flex-col">
        <span className="text-xs font-medium text-mute">{categoryLabel(product.type)}</span>
        <h3
          onClick={() => onQuickView(product)}
          className="mt-0.5 line-clamp-2 min-h-[2.6rem] cursor-pointer font-display text-sm leading-snug text-ink hover:text-wine sm:text-base"
        >
          {product.name}
        </h3>

        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          {nonFixed ? (
            <span className="text-sm font-bold text-wine sm:text-base">
              {formatProductPrice(product, lang)}
            </span>
          ) : (
            <>
              <span className="text-lg font-bold text-wine">{formatINR(product.price)}</span>
              {product.mrp > product.price && (
                <span className="text-xs text-mute line-through">{formatINR(product.mrp)}</span>
              )}
            </>
          )}
        </div>

        {product.stock > 0 && product.stock <= 5 && (
          <span className="mt-1 text-xs font-semibold text-rose-700">
            {formatTemplate(t.product.onlyLeft, { count: product.stock })}
          </span>
        )}

        {nonFixed ? (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="mt-auto pt-3"
          >
            <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-gold bg-ivory px-3 py-2 text-xs font-bold text-wine transition hover:bg-gold/20 sm:text-sm">
              <ZoomIn className="h-3.5 w-3.5" />
              <span>{t.product.viewDetails}</span>
            </span>
          </button>
        ) : (
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addItem(product)}
            className="mt-auto pt-3"
          >
            <span
              className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition sm:text-sm ${
                outOfStock
                  ? "cursor-not-allowed bg-stone-200 text-stone-500"
                  : "bg-gold text-ink hover:bg-gold-light"
              }`}
            >
              {!outOfStock && <ShoppingBag className="h-4 w-4" />}
              <span>{outOfStock ? t.product.outOfStock : t.product.addToCart}</span>
            </span>
          </button>
        )}
      </div>
    </article>
  );
}

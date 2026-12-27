import { ShoppingBag, Star } from "lucide-react";
import { ProductImage } from "@/components/ui/ProductImage";
import { formatINR, formatProductPrice, getDiscountPercent, isPriceTBD } from "@/lib/format";
import { formatTemplate, useTranslation } from "@/lib/i18n";
import { useCartStore } from "@/stores/useCartStore";

export function ProductCard({ product, onQuickView }) {
  const addItem = useCartStore((s) => s.addItem);
  const { t, categoryLabel } = useTranslation();
  const tbd = isPriceTBD(product);
  const discount = getDiscountPercent(product.price, product.mrp);
  const outOfStock = product.stock < 1;

  return (
    <article className="group flex flex-col rounded-2xl border border-line bg-white p-3 transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-wine/10">
      <button
        type="button"
        onClick={() => onQuickView(product)}
        className="relative h-40 w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#fff4ea] to-[#f7e3ea]"
      >
        <ProductImage
          image={product.image}
          type={product.type}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        {discount > 0 && (
          <span className="absolute top-2 left-2 rounded-full bg-emerald-700 px-2 py-0.5 text-[11px] font-semibold text-white shadow-xs">
            {formatTemplate(t.product.off, { percent: discount })}
          </span>
        )}
        {product.featured && (
          <span className="absolute top-2 right-2 inline-flex items-center gap-0.5 rounded-full bg-gold px-2 py-0.5 text-[11px] font-semibold text-ink shadow-xs">
            <Star className="h-3 w-3 fill-ink" /> {t.product.bestseller}
          </span>
        )}
      </button>

      <div className="mt-3 flex flex-1 flex-col">
        <span className="text-xs font-medium text-mute">{categoryLabel(product.type)}</span>
        <h3
          onClick={() => onQuickView(product)}
          className="mt-0.5 line-clamp-2 min-h-[2.75rem] cursor-pointer font-display text-base leading-snug text-ink hover:text-wine"
        >
          {product.name}
        </h3>

        <div className="mt-2 flex items-baseline gap-2">
          {tbd ? (
            <span className="text-sm font-semibold text-wine">{formatProductPrice(product)}</span>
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

        {tbd ? (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="mt-auto pt-3"
          >
            <span className="inline-flex w-full items-center justify-center rounded-lg border border-gold bg-ivory px-3 py-2.5 text-sm font-bold text-wine transition hover:bg-gold/20">
              {t.product.viewDetails}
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
              className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-bold transition ${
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

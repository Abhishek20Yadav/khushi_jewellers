import { CheckCircle2, Gift, ShieldCheck, ZoomIn } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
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

export function ProductDetailModal({ product, onClose }) {
  const addItem = useCartStore((s) => s.addItem);
  const { lang, t, categoryLabel } = useTranslation();
  const [fullPhotoOpen, setFullPhotoOpen] = useState(false);

  if (!product) return null;

  const isRange = isPriceRange(product);
  const nonFixed = isNonFixedPrice(product);
  const discount = getDiscountPercent(product.price, product.mrp);
  const outOfStock = product.stock < 1;

  return (
    <>
      <Modal
        open={Boolean(product)}
        onClose={() => {
          setFullPhotoOpen(false);
          onClose();
        }}
        maxWidthClass="max-w-lg"
        title={categoryLabel(product.type)}
      >
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setFullPhotoOpen(true)}
            className="group relative flex max-h-[55vh] w-full items-center justify-center overflow-hidden rounded-2xl border border-line bg-[#fff8f0]"
          >
            <ProductImage
              image={product.image}
              type={product.type}
              alt={product.name}
              className="max-h-[55vh] w-full object-contain p-1.5"
            />
            <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-black/70 px-3 py-1 text-xs font-medium text-white transition group-hover:bg-gold group-hover:text-ink">
              <ZoomIn className="h-3.5 w-3.5" />
              {t.product.viewFullPhoto}
            </span>
          </button>

          <div>
            <h3 className="font-display text-2xl text-ink">{product.name}</h3>
            <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
              {nonFixed ? (
                <div className="space-y-1">
                  <span className="inline-block text-xl font-bold text-wine">
                    {formatProductPrice(product, lang)}
                  </span>
                  {isRange && (
                    <p className="text-xs text-mute">{t.product.priceRangeHint}</p>
                  )}
                </div>
              ) : (
                <>
                  <span className="text-2xl font-bold text-wine">{formatINR(product.price)}</span>
                  {product.mrp > product.price && (
                    <span className="text-sm text-mute line-through">{formatINR(product.mrp)}</span>
                  )}
                  {discount > 0 && (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      {formatTemplate(t.product.save, { percent: discount })}
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          <p className="text-sm leading-relaxed text-ink/85">
            {product.description || formatTemplate(t.product.defaultDesc, { name: product.name })}
          </p>

          <div className="grid grid-cols-3 gap-2 rounded-xl border border-line bg-ivory/70 p-3 text-center text-xs text-ink">
            <div className="flex flex-col items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-wine" />
              <span>{t.product.qualityChecked}</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Gift className="h-4 w-4 text-wine" />
              <span>{t.product.giftPacking}</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <ShieldCheck className="h-4 w-4 text-wine" />
              <span>
                {outOfStock
                  ? t.product.outOfStock
                  : formatTemplate(t.product.available, { count: product.stock })}
              </span>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            {nonFixed ? (
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-gold-light"
              >
                {formatProductPrice(product, lang)}
              </button>
            ) : (
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => {
                  addItem(product);
                  onClose();
                }}
                className="flex-1 rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-50"
              >
                {outOfStock ? t.product.outOfStock : t.product.addToCart}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-mute hover:bg-ivory hover:text-ink"
            >
              {t.product.close}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={fullPhotoOpen}
        onClose={() => setFullPhotoOpen(false)}
        maxWidthClass="max-w-4xl"
        title={product.name}
      >
        <div className="flex items-center justify-center rounded-xl bg-black/95 p-2">
          <ProductImage
            image={product.image}
            type={product.type}
            alt={product.name}
            className="max-h-[82vh] w-full rounded-lg object-contain"
          />
        </div>
      </Modal>
    </>
  );
}

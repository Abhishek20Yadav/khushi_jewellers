import { CheckCircle2, Gift, ShieldCheck } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ProductImage } from "@/components/ui/ProductImage";
import { formatINR, formatProductPrice, getDiscountPercent, isPriceTBD } from "@/lib/format";
import { formatTemplate, useTranslation } from "@/lib/i18n";
import { useCartStore } from "@/stores/useCartStore";

export function ProductDetailModal({ product, onClose }) {
  const addItem = useCartStore((s) => s.addItem);
  const { t, categoryLabel } = useTranslation();

  if (!product) return null;

  const tbd = isPriceTBD(product);
  const discount = getDiscountPercent(product.price, product.mrp);
  const outOfStock = product.stock < 1;

  return (
    <Modal
      open={Boolean(product)}
      onClose={onClose}
      maxWidthClass="max-w-lg"
      title={categoryLabel(product.type)}
    >
      <div className="space-y-4">
        <div className="h-72 overflow-hidden rounded-2xl bg-gradient-to-br from-[#fff4ea] to-[#f7e3ea]">
          <ProductImage
            image={product.image}
            type={product.type}
            alt={product.name}
            className="h-full w-full object-contain"
          />
        </div>

        <div>
          <h3 className="font-display text-2xl text-ink">{product.name}</h3>
          <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
            {tbd ? (
              <span className="text-lg font-bold text-wine">{formatProductPrice(product)}</span>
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
          {tbd ? (
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-gold-light"
            >
              {t.product.priceTbd}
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
  );
}

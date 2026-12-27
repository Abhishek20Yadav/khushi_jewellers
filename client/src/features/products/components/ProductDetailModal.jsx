import { CheckCircle2, Clock, Gift, MessageCircle, PhoneCall, ShieldCheck, ZoomIn } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Modal } from "@/components/ui/Modal";
import { ProductImage } from "@/components/ui/ProductImage";
import {
  buildTelUrl,
  buildWhatsAppUrl,
  useShopSettingsQuery,
} from "@/features/settings/api/settingsQueries";
import {
  formatINR,
  formatProductPrice,
  getDiscountPercent,
  isNonFixedPrice,
  isPriceRange,
} from "@/lib/format";
import { formatTemplate, useTranslation } from "@/lib/i18n";
import { useAuthStore } from "@/stores/useAuthStore";
import { useCartStore } from "@/stores/useCartStore";

export function ProductDetailModal({ product, onClose }) {
  const addItem = useCartStore((s) => s.addItem);
  const user = useAuthStore((s) => s.user);
  const { data: shop } = useShopSettingsQuery();
  const { lang, t, categoryLabel } = useTranslation();
  const [fullPhotoOpen, setFullPhotoOpen] = useState(false);

  if (!product) return null;

  const isRange = isPriceRange(product);
  const nonFixed = isNonFixedPrice(product);
  const discount = getDiscountPercent(product.price, product.mrp);
  const outOfStock = product.stock < 1;

  const ownerName = shop?.ownerName || t.brand.subtitle;
  const telUrl = buildTelUrl(shop?.phone);
  const waMessage = formatTemplate(t.contact.inquiryTemplate, {
    owner: ownerName,
    name: product.name,
    type: categoryLabel(product.type),
    price: formatProductPrice(product, lang),
  });
  const waUrl = buildWhatsAppUrl(shop?.whatsapp || shop?.phone, waMessage);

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
            className="group relative flex max-h-[52vh] w-full items-center justify-center overflow-hidden rounded-2xl border border-line bg-[#fff8f0]"
          >
            <ProductImage
              image={product.image}
              type={product.type}
              alt={product.name}
              className="max-h-[52vh] w-full object-contain p-1.5"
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

          {/* Direct Shop Owner Connection Box */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-emerald-950">{t.contact.boxTitle}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-emerald-900/90">
                  {t.contact.boxSub}
                </p>
              </div>
            </div>

            {telUrl || waUrl ? (
              <div className="mt-3 space-y-2">
                <div className="grid gap-2 sm:grid-cols-2">
                  {telUrl && (
                    <a
                      href={telUrl}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-wine px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-wine-light"
                    >
                      <PhoneCall className="h-4 w-4" />
                      <span>{t.contact.callBtn}</span>
                    </a>
                  )}
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>{t.contact.whatsappBtn}</span>
                    </a>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-medium text-emerald-900">
                  <span>{ownerName}{shop?.phone ? ` · ${shop.phone}` : ""}</span>
                  {shop?.timings && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {t.contact.timingsPrefix} {shop.timings}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-900">
                <span>{t.contact.noPhoneNote}</span>
                {user?.isAdmin && (
                  <Link
                    to="/admin?tab=contact"
                    onClick={onClose}
                    className="font-bold text-wine underline"
                  >
                    {t.contact.addPhoneAdminLink}
                  </Link>
                )}
              </div>
            )}
          </div>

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

          <div className="flex gap-3 pt-1">
            {!nonFixed && (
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
              className={`rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-mute hover:bg-ivory hover:text-ink ${
                nonFixed ? "w-full" : ""
              }`}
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

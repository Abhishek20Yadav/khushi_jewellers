import { Calendar, Clock, Edit3, Eye, Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Modal } from "@/components/ui/Modal";
import { useDailyRateQuery } from "@/features/rates/api/rateQueries";
import { formatDateIN, formatINR, formatRateDisplay, parseNumericRate } from "@/lib/format";
import { formatTemplate, useTranslation } from "@/lib/i18n";
import { resolveProductImageUrl } from "@/lib/images";
import { useAuthStore } from "@/stores/useAuthStore";

export function DailyRateBanner() {
  const { data: rate } = useDailyRateQuery();
  const user = useAuthStore((s) => s.user);
  const { t } = useTranslation();
  const [zoomOpen, setZoomOpen] = useState(false);
  const [imgBroken, setImgBroken] = useState(false);

  if (rate && rate.isActive === false) {
    return null;
  }

  const imageSrc = rate?.imageUrl && !imgBroken ? resolveProductImageUrl(rate.imageUrl) : "";
  const hasGold = Boolean(rate?.goldRate);
  const hasSilver = Boolean(rate?.silverRate);
  const hasStructuredRates = hasGold || hasSilver;
  const hasContent = Boolean(hasStructuredRates || imageSrc);

  const goldNum = parseNumericRate(rate?.goldRate);
  const silverNum = parseNumericRate(rate?.silverRate);
  const goldPerGram = goldNum && goldNum >= 25000 ? Math.round(goldNum / 10) : null;
  const silverPer10g = silverNum && silverNum >= 25000 ? Math.round(silverNum / 100) : null;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      <div className="overflow-hidden rounded-3xl border-2 border-gold/60 bg-gradient-to-br from-[#34081d] via-wine to-[#6b1a40] p-4 text-white shadow-xl sm:p-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-xs font-bold text-ink shadow-xs">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-700" />
              {t.rates.liveBadge}
            </span>
            <h2 className="font-display text-lg text-white sm:text-2xl">
              {rate?.title || t.rates.defaultTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs text-white/85">
            {rate?.rateDate && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1">
                <Calendar className="h-3.5 w-3.5 text-gold" />
                {rate.rateDate}
              </span>
            )}
            {rate?.updatedAt && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-gold" />
                {t.rates.updatedAt} {formatDateIN(rate.updatedAt, true)}
              </span>
            )}
            {user?.isAdmin && (
              <Link
                to="/admin?tab=rates"
                className="inline-flex items-center gap-1 rounded-lg border border-gold/60 bg-white/5 px-2.5 py-1 font-semibold text-gold transition hover:bg-gold hover:text-ink"
              >
                <Edit3 className="h-3.5 w-3.5" /> {t.rates.updateLink}
              </Link>
            )}
          </div>
        </div>

        {/* Body */}
        {!hasContent ? (
          <div className="mt-4 rounded-2xl border border-gold/30 bg-black/20 px-4 py-6 text-center text-sm text-white/90">
            {t.rates.comingSoon}
          </div>
        ) : hasStructuredRates ? (
          <div className="mt-5 space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {/* Gold Card */}
              {hasGold && (
                <div className="relative overflow-hidden rounded-2xl border border-gold/60 bg-gradient-to-br from-[#5a3b08]/80 via-[#3d2604]/85 to-[#241603]/90 p-5 shadow-md">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-gold">
                        <Sparkles className="h-4 w-4" />
                        {rate.goldLabel || t.rates.goldLabel}
                      </span>
                      <p className="mt-0.5 text-xs text-amber-100/80">{t.rates.goldUnit}</p>
                    </div>
                    <span className="rounded-full bg-gold/20 px-2.5 py-0.5 text-[11px] font-semibold text-gold">
                      GOLD
                    </span>
                  </div>

                  <p className="mt-3 font-display text-3xl font-bold tracking-wide text-white sm:text-4xl">
                    {formatRateDisplay(rate.goldRate)}
                  </p>

                  {goldPerGram && (
                    <p className="mt-1.5 inline-flex items-center rounded-lg bg-gold/20 px-2.5 py-1 text-xs font-semibold text-amber-100">
                      {formatTemplate(t.rates.goldPerGram, { price: formatINR(goldPerGram) })}
                    </p>
                  )}

                  {(rate.goldLow || rate.goldHigh) && (
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3 text-xs">
                      {rate.goldLow && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-black/35 px-2.5 py-1 text-amber-100">
                          <TrendingDown className="h-3.5 w-3.5 text-rose-300" />
                          {t.rates.lowLabel}: <b>{formatRateDisplay(rate.goldLow)}</b>
                        </span>
                      )}
                      {rate.goldHigh && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-black/35 px-2.5 py-1 text-amber-100">
                          <TrendingUp className="h-3.5 w-3.5 text-emerald-300" />
                          {t.rates.highLabel}: <b>{formatRateDisplay(rate.goldHigh)}</b>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Silver Card */}
              {hasSilver && (
                <div className="relative overflow-hidden rounded-2xl border border-slate-300/45 bg-gradient-to-br from-slate-700/70 via-slate-800/80 to-slate-900/90 p-5 shadow-md">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-100">
                        <Sparkles className="h-4 w-4 text-slate-200" />
                        {rate.silverLabel || t.rates.silverLabel}
                      </span>
                      <p className="mt-0.5 text-xs text-slate-300">{t.rates.silverUnit}</p>
                    </div>
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-slate-100">
                      SILVER
                    </span>
                  </div>

                  <p className="mt-3 font-display text-3xl font-bold tracking-wide text-white sm:text-4xl">
                    {formatRateDisplay(rate.silverRate)}
                  </p>

                  {silverPer10g && (
                    <p className="mt-1.5 inline-flex items-center rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold text-slate-100">
                      {formatTemplate(t.rates.silverPer10g, { price: formatINR(silverPer10g) })}
                    </p>
                  )}

                  {(rate.silverLow || rate.silverHigh) && (
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3 text-xs">
                      {rate.silverLow && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-black/35 px-2.5 py-1 text-slate-200">
                          <TrendingDown className="h-3.5 w-3.5 text-rose-300" />
                          {t.rates.lowLabel}: <b>{formatRateDisplay(rate.silverLow)}</b>
                        </span>
                      )}
                      {rate.silverHigh && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-black/35 px-2.5 py-1 text-slate-200">
                          <TrendingUp className="h-3.5 w-3.5 text-emerald-300" />
                          {t.rates.highLabel}: <b>{formatRateDisplay(rate.silverHigh)}</b>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/10 px-4 py-2.5 text-xs text-white/90 sm:text-sm">
              <span>{rate?.note || t.rates.gstDisclaimer}</span>
              {imageSrc && (
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-gold/50 bg-black/25 px-3 py-1.5 text-xs font-semibold text-gold transition hover:bg-gold hover:text-ink"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {t.rates.viewPhoto}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-4 flex flex-col items-center justify-center gap-3 rounded-2xl border border-gold/30 bg-black/20 px-4 py-5 text-center">
            <img
              src={imageSrc}
              alt={rate?.title || t.rates.defaultTitle}
              onError={() => setImgBroken(true)}
              onClick={() => setZoomOpen(true)}
              className="max-h-72 w-full cursor-pointer rounded-xl object-contain"
            />
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-4 py-2 text-xs font-bold text-ink transition hover:bg-gold-light"
            >
              <Eye className="h-3.5 w-3.5" /> {t.rates.tapToZoom}
            </button>
          </div>
        )}
      </div>

      {imageSrc && (
        <Modal
          open={zoomOpen}
          onClose={() => setZoomOpen(false)}
          maxWidthClass="max-w-3xl"
          title={rate?.title || t.rates.defaultTitle}
        >
          <img
            src={imageSrc}
            alt={rate?.title || t.rates.defaultTitle}
            onError={() => setImgBroken(true)}
            className="max-h-[78vh] w-full rounded-xl object-contain"
          />
        </Modal>
      )}
    </section>
  );
}

import { Clock, Edit3, TrendingUp, ZoomIn } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Modal } from "@/components/ui/Modal";
import { useDailyRateQuery } from "@/features/rates/api/rateQueries";
import { formatDateIN } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import { resolveProductImageUrl } from "@/lib/images";
import { useAuthStore } from "@/stores/useAuthStore";

export function DailyRateBanner() {
  const { data: rate } = useDailyRateQuery();
  const user = useAuthStore((s) => s.user);
  const { t } = useTranslation();
  const [zoomOpen, setZoomOpen] = useState(false);

  const hasContent = Boolean(rate && (rate.imageUrl || rate.goldRate || rate.silverRate));

  if (rate && rate.isActive === false) {
    return null;
  }

  const imageSrc = rate?.imageUrl ? resolveProductImageUrl(rate.imageUrl) : "";

  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      <div className="overflow-hidden rounded-2xl border-2 border-gold/55 bg-gradient-to-br from-wine-dark via-wine to-wine-light p-4 text-white shadow-lg sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-xs font-bold text-ink">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-700" />
              {t.rates.liveBadge}
            </span>
            <h2 className="font-display text-lg text-white sm:text-2xl">
              {rate?.title || t.rates.defaultTitle}
            </h2>
          </div>

          <div className="flex items-center gap-3 text-xs text-white/85">
            {rate?.updatedAt && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-gold" />
                {t.rates.updatedAt} {formatDateIN(rate.updatedAt, true)}
              </span>
            )}
            {user?.isAdmin && (
              <Link
                to="/admin?tab=rates"
                className="inline-flex items-center gap-1 rounded-lg border border-gold/60 px-2.5 py-1 font-semibold text-gold transition hover:bg-gold hover:text-ink"
              >
                <Edit3 className="h-3.5 w-3.5" /> {t.rates.updateLink}
              </Link>
            )}
          </div>
        </div>

        {!hasContent ? (
          <div className="mt-4 rounded-xl border border-gold/30 bg-black/20 px-4 py-5 text-center text-sm text-white/90">
            {t.rates.comingSoon}
          </div>
        ) : (
        <div className="mt-4 grid items-center gap-5 lg:grid-cols-12">
          {(rate?.goldRate || rate?.silverRate || rate?.note) && (
            <div
              className={`space-y-3 ${imageSrc ? "lg:col-span-5" : "lg:col-span-12"}`}
            >
              {(rate?.goldRate || rate?.silverRate) && (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  {rate?.goldRate && (
                    <div className="flex items-center justify-between rounded-xl border border-gold/40 bg-black/25 px-4 py-3">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-gold">
                        <TrendingUp className="h-4 w-4" /> {t.rates.goldLabel}
                      </span>
                      <span className="text-lg font-bold tracking-wide text-white">
                        {rate.goldRate}
                      </span>
                    </div>
                  )}
                  {rate?.silverRate && (
                    <div className="flex items-center justify-between rounded-xl border border-white/25 bg-black/25 px-4 py-3">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-stone-200">
                        <TrendingUp className="h-4 w-4" /> {t.rates.silverLabel}
                      </span>
                      <span className="text-lg font-bold tracking-wide text-white">
                        {rate.silverRate}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {rate?.note && (
                <p className="rounded-xl bg-white/10 px-4 py-2.5 text-sm text-white/95">
                  {rate.note}
                </p>
              )}
            </div>
          )}

          {imageSrc && (
            <div
              className={
                rate?.goldRate || rate?.silverRate || rate?.note
                  ? "lg:col-span-7"
                  : "lg:col-span-12"
              }
            >
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="group relative block w-full overflow-hidden rounded-xl border border-gold/40 bg-black/30"
              >
                <img
                  src={imageSrc}
                  alt={rate?.title || t.rates.defaultTitle}
                  className="mx-auto max-h-80 w-full object-contain"
                />
                <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-black/75 px-3 py-1 text-xs font-medium text-white transition group-hover:bg-gold group-hover:text-ink">
                  <ZoomIn className="h-3.5 w-3.5" /> {t.rates.tapToZoom}
                </span>
              </button>
            </div>
          )}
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
            className="w-full rounded-xl object-contain"
          />
        </Modal>
      )}
    </section>
  );
}

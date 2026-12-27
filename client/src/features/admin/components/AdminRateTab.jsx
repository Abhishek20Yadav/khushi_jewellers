import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, RefreshCw, Sparkles, TrendingDown, TrendingUp, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  useDailyRateQuery,
  useUpdateDailyRateMutation,
  useUploadRateImageMutation,
} from "@/features/rates/api/rateQueries";
import { formatINR, formatRateDisplay, parseNumericRate } from "@/lib/format";
import { formatTemplate, useTranslation } from "@/lib/i18n";
import { resolveProductImageUrl } from "@/lib/images";
import { extractRatesFromImage } from "@/lib/rateOcr";

const rateSchema = z.object({
  title: z.string().trim().max(120).optional().default(""),
  imageUrl: z.string().trim().max(500).optional().default(""),
  goldRate: z.string().trim().max(60).optional().default(""),
  goldLabel: z.string().trim().max(80).optional().default(""),
  goldLow: z.string().trim().max(40).optional().default(""),
  goldHigh: z.string().trim().max(40).optional().default(""),
  silverRate: z.string().trim().max(60).optional().default(""),
  silverLabel: z.string().trim().max(80).optional().default(""),
  silverLow: z.string().trim().max(40).optional().default(""),
  silverHigh: z.string().trim().max(40).optional().default(""),
  rateDate: z.string().trim().max(60).optional().default(""),
  note: z.string().trim().max(240).optional().default(""),
  isActive: z.boolean().default(true),
});

export function AdminRateTab() {
  const { t } = useTranslation();
  const { data: rate } = useDailyRateQuery();
  const saveMutation = useUpdateDailyRateMutation();
  const uploadMutation = useUploadRateImageMutation();
  const [ocrProgress, setOcrProgress] = useState(null);
  const [localFile, setLocalFile] = useState(null);
  const [scannedText, setScannedText] = useState("");
  const [hydrated, setHydrated] = useState(false);

  const { register, handleSubmit, reset, setValue, watch } = useForm({
    resolver: zodResolver(rateSchema),
    defaultValues: {
      title: "आज का सोना-चाँदी भाव",
      imageUrl: "",
      goldRate: "",
      goldLabel: "",
      goldLow: "",
      goldHigh: "",
      silverRate: "",
      silverLabel: "",
      silverLow: "",
      silverHigh: "",
      rateDate: "",
      note: "",
      isActive: true,
    },
  });

  useEffect(() => {
    if (rate && !hydrated) {
      reset({
        title: rate.title || "आज का सोना-चाँदी भाव",
        imageUrl: rate.imageUrl || "",
        goldRate: rate.goldRate || "",
        goldLabel: rate.goldLabel || "",
        goldLow: rate.goldLow || "",
        goldHigh: rate.goldHigh || "",
        silverRate: rate.silverRate || "",
        silverLabel: rate.silverLabel || "",
        silverLow: rate.silverLow || "",
        silverHigh: rate.silverHigh || "",
        rateDate: rate.rateDate || "",
        note: rate.note || "",
        isActive: rate.isActive ?? true,
      });
      setHydrated(true);
    }
  }, [rate, hydrated, reset]);

  const watchedImage = watch("imageUrl");
  const watchedGold = watch("goldRate");
  const watchedGoldLabel = watch("goldLabel");
  const watchedGoldLow = watch("goldLow");
  const watchedGoldHigh = watch("goldHigh");
  const watchedSilver = watch("silverRate");
  const watchedSilverLabel = watch("silverLabel");
  const watchedSilverLow = watch("silverLow");
  const watchedSilverHigh = watch("silverHigh");

  const previewSrc = watchedImage ? resolveProductImageUrl(watchedImage) : "";
  const goldNum = parseNumericRate(watchedGold);
  const silverNum = parseNumericRate(watchedSilver);

  const runOcr = async (source) => {
    try {
      setOcrProgress(0);
      const parsed = await extractRatesFromImage(source, (pct) => setOcrProgress(pct));
      setScannedText(parsed.rawText || "");
      let foundAny = false;
      const fill = (field, val) => {
        if (val) {
          setValue(field, val, { shouldDirty: true });
          foundAny = true;
        }
      };
      fill("goldRate", parsed.goldRate);
      fill("goldLabel", parsed.goldLabel);
      fill("goldLow", parsed.goldLow);
      fill("goldHigh", parsed.goldHigh);
      fill("silverRate", parsed.silverRate);
      fill("silverLabel", parsed.silverLabel);
      fill("silverLow", parsed.silverLow);
      fill("silverHigh", parsed.silverHigh);
      fill("rateDate", parsed.rateDate);
      fill("note", parsed.note);

      if (foundAny) {
        toast.success(t.admin.rateOcrDone);
      } else {
        toast.info(t.admin.rateOcrEmpty);
      }
    } catch {
      toast.info(t.admin.rateOcrEmpty);
    } finally {
      setOcrProgress(null);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLocalFile(file);
    uploadMutation.mutate(file, {
      onSuccess: (url) => {
        setValue("imageUrl", url, { shouldDirty: true });
      },
    });
    void runOcr(file);
    e.target.value = "";
  };

  const onSubmit = (values) => {
    saveMutation.mutate(values);
  };

  const isOcrBusy = ocrProgress !== null;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-2xl border border-line bg-white p-5 shadow-xs"
    >
      <div>
        <h3 className="font-display text-xl text-wine">{t.admin.rateHeading}</h3>
        <p className="mt-1 text-sm text-mute">{t.admin.rateSubheading}</p>
      </div>

      {/* Upload + Auto-OCR */}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-mute">
          {t.admin.rateImageLabel}
        </label>
        <div className="rounded-xl border border-line bg-ivory/60 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-wine px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-wine-light">
              <ImagePlus className="h-4 w-4" />
              <span>{uploadMutation.isPending ? t.admin.rateUploading : t.admin.rateUploadBtn}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleFileChange}
                disabled={uploadMutation.isPending || isOcrBusy}
                className="hidden"
              />
            </label>

            {(localFile || previewSrc) && (
              <button
                type="button"
                disabled={isOcrBusy}
                onClick={() => void runOcr(localFile || previewSrc)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gold bg-white px-3 py-2 text-xs font-semibold text-wine hover:bg-gold/15 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isOcrBusy ? "animate-spin" : ""}`} />
                {t.admin.rateReReadBtn}
              </button>
            )}

            {watchedImage && (
              <button
                type="button"
                onClick={() => {
                  setValue("imageUrl", "", { shouldDirty: true });
                  setLocalFile(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-3 py-2 text-xs font-medium text-mute hover:text-rose-700"
              >
                <X className="h-3.5 w-3.5" /> {t.admin.clearImage}
              </button>
            )}
            <span className="text-xs text-mute">{t.admin.imageHint}</span>
          </div>

          {isOcrBusy && (
            <div className="mt-3 rounded-lg border border-gold/50 bg-amber-50 px-3 py-2 text-xs font-semibold text-wine">
              {formatTemplate(t.admin.rateReadingOcr, { percent: ocrProgress })}
            </div>
          )}

          {scannedText && !isOcrBusy && (
            <details className="mt-3 rounded-lg border border-line bg-white px-3 py-2 text-xs text-mute">
              <summary className="cursor-pointer font-semibold text-wine">
                {t.admin.rateScannedTextBtn}
              </summary>
              <pre className="mt-2 max-h-36 overflow-auto whitespace-pre-wrap rounded bg-ivory p-2 text-[11px] text-ink">
                {scannedText}
              </pre>
            </details>
          )}

          <input
            placeholder={t.admin.imageUrlPh}
            {...register("imageUrl")}
            className="mt-3 w-full rounded-lg border border-line bg-white px-3 py-2 text-xs outline-none focus:border-gold"
          />

          {previewSrc && (
            <div className="mt-3 overflow-hidden rounded-xl border border-line bg-black/90 p-2">
              <img
                src={previewSrc}
                alt="Daily Rate Preview"
                className="mx-auto max-h-56 w-full object-contain"
              />
            </div>
          )}
        </div>
      </div>

      {/* Live Customer Preview Card */}
      {(watchedGold || watchedSilver) && (
        <div className="rounded-2xl border border-gold/50 bg-gradient-to-br from-[#34081d] via-wine to-[#6b1a40] p-4 text-white">
          <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-gold">
            <Sparkles className="h-3.5 w-3.5" />
            ग्राहकों को होम पेज पर ऐसा साफ़ कार्ड दिखेगा:
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {watchedGold && (
              <div className="rounded-xl border border-gold/50 bg-black/30 p-3">
                <p className="text-xs font-semibold text-gold">{watchedGoldLabel || t.rates.goldLabel}</p>
                <p className="mt-1 font-display text-2xl font-bold">{formatRateDisplay(watchedGold)}</p>
                {goldNum && goldNum >= 25000 && (
                  <p className="text-[11px] text-amber-100/90">
                    {formatTemplate(t.rates.goldPerGram, { price: formatINR(Math.round(goldNum / 10)) })}
                  </p>
                )}
                {(watchedGoldLow || watchedGoldHigh) && (
                  <p className="mt-1 flex gap-2 text-[11px] text-amber-100/80">
                    {watchedGoldLow && <span className="inline-flex items-center gap-0.5"><TrendingDown className="h-3 w-3 text-rose-300" /> {formatRateDisplay(watchedGoldLow)}</span>}
                    {watchedGoldHigh && <span className="inline-flex items-center gap-0.5"><TrendingUp className="h-3 w-3 text-emerald-300" /> {formatRateDisplay(watchedGoldHigh)}</span>}
                  </p>
                )}
              </div>
            )}
            {watchedSilver && (
              <div className="rounded-xl border border-slate-300/40 bg-black/30 p-3">
                <p className="text-xs font-semibold text-slate-200">{watchedSilverLabel || t.rates.silverLabel}</p>
                <p className="mt-1 font-display text-2xl font-bold">{formatRateDisplay(watchedSilver)}</p>
                {silverNum && silverNum >= 25000 && (
                  <p className="text-[11px] text-slate-200/90">
                    {formatTemplate(t.rates.silverPer10g, { price: formatINR(Math.round(silverNum / 100)) })}
                  </p>
                )}
                {(watchedSilverLow || watchedSilverHigh) && (
                  <p className="mt-1 flex gap-2 text-[11px] text-slate-200/80">
                    {watchedSilverLow && <span className="inline-flex items-center gap-0.5"><TrendingDown className="h-3 w-3 text-rose-300" /> {formatRateDisplay(watchedSilverLow)}</span>}
                    {watchedSilverHigh && <span className="inline-flex items-center gap-0.5"><TrendingUp className="h-3 w-3 text-emerald-300" /> {formatRateDisplay(watchedSilverHigh)}</span>}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Gold Inputs */}
      <div className="grid gap-3 rounded-xl border border-amber-200 bg-amber-50/50 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-amber-900">
            {t.admin.rateGoldLabel}
          </label>
          <input
            placeholder={t.admin.rateGoldPh}
            {...register("goldRate")}
            className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm font-semibold outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-amber-900">
            {t.admin.rateGoldPurityLabel}
          </label>
          <input
            placeholder={t.admin.rateGoldPurityPh}
            {...register("goldLabel")}
            className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-amber-900">
            {t.admin.rateLowLabel}
          </label>
          <input
            placeholder="128962"
            {...register("goldLow")}
            className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-amber-900">
            {t.admin.rateHighLabel}
          </label>
          <input
            placeholder="129763"
            {...register("goldHigh")}
            className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm outline-none focus:border-gold"
          />
        </div>
      </div>

      {/* Silver Inputs */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-800">
            {t.admin.rateSilverLabel}
          </label>
          <input
            placeholder={t.admin.rateSilverPh}
            {...register("silverRate")}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-800">
            {t.admin.rateSilverPurityLabel}
          </label>
          <input
            placeholder={t.admin.rateSilverPurityPh}
            {...register("silverLabel")}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-800">
            {t.admin.rateLowLabel}
          </label>
          <input
            placeholder="151264"
            {...register("silverLow")}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-800">
            {t.admin.rateHighLabel}
          </label>
          <input
            placeholder="153100"
            {...register("silverHigh")}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-gold"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-mute">
            {t.admin.rateTitleLabel}
          </label>
          <input
            placeholder={t.admin.rateTitlePh}
            {...register("title")}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-mute">
            {t.admin.rateDateLabel}
          </label>
          <input
            placeholder={t.admin.rateDatePh}
            {...register("rateDate")}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-mute">
            {t.admin.rateNoteLabel}
          </label>
          <input
            placeholder={t.admin.rateNotePh}
            {...register("note")}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink">
          <input type="checkbox" {...register("isActive")} className="h-4 w-4 rounded accent-wine" />
          <span>{t.admin.rateShowOnHome}</span>
        </label>

        <button
          type="submit"
          disabled={saveMutation.isPending || uploadMutation.isPending || isOcrBusy}
          className="rounded-xl bg-gold px-6 py-2.5 text-sm font-bold text-ink transition hover:bg-gold-light disabled:opacity-60"
        >
          {saveMutation.isPending ? t.admin.saving : t.admin.rateSaveBtn}
        </button>
      </div>
    </form>
  );
}

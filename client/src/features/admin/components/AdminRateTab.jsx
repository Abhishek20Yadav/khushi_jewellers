import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, X } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  useDailyRateQuery,
  useUpdateDailyRateMutation,
  useUploadRateImageMutation,
} from "@/features/rates/api/rateQueries";
import { useTranslation } from "@/lib/i18n";
import { resolveProductImageUrl } from "@/lib/images";

const rateSchema = z.object({
  title: z.string().trim().max(120).optional().default(""),
  imageUrl: z.string().trim().max(500).optional().default(""),
  goldRate: z.string().trim().max(60).optional().default(""),
  silverRate: z.string().trim().max(60).optional().default(""),
  note: z.string().trim().max(240).optional().default(""),
  isActive: z.boolean().default(true),
});

export function AdminRateTab() {
  const { t } = useTranslation();
  const { data: rate } = useDailyRateQuery();
  const saveMutation = useUpdateDailyRateMutation();
  const uploadMutation = useUploadRateImageMutation();

  const { register, handleSubmit, reset, setValue, watch } = useForm({
    resolver: zodResolver(rateSchema),
    defaultValues: {
      title: "आज का सोना-चाँदी भाव",
      imageUrl: "",
      goldRate: "",
      silverRate: "",
      note: "",
      isActive: true,
    },
  });

  useEffect(() => {
    if (rate) {
      reset({
        title: rate.title || "आज का सोना-चाँदी भाव",
        imageUrl: rate.imageUrl || "",
        goldRate: rate.goldRate || "",
        silverRate: rate.silverRate || "",
        note: rate.note || "",
        isActive: rate.isActive ?? true,
      });
    }
  }, [rate, reset]);

  const watchedImage = watch("imageUrl");
  const previewSrc = watchedImage ? resolveProductImageUrl(watchedImage) : "";

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadMutation.mutate(file, {
      onSuccess: (url) => {
        setValue("imageUrl", url, { shouldDirty: true });
      },
    });
    e.target.value = "";
  };

  const onSubmit = (values) => {
    saveMutation.mutate(values);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-2xl border border-line bg-white p-5 shadow-xs"
    >
      <div>
        <h3 className="font-display text-xl text-wine">{t.admin.rateHeading}</h3>
        <p className="mt-1 text-sm text-mute">{t.admin.rateSubheading}</p>
      </div>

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
                disabled={uploadMutation.isPending}
                className="hidden"
              />
            </label>

            {watchedImage && (
              <button
                type="button"
                onClick={() => setValue("imageUrl", "", { shouldDirty: true })}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-3 py-2 text-xs font-medium text-mute hover:text-rose-700"
              >
                <X className="h-3.5 w-3.5" /> {t.admin.clearImage}
              </button>
            )}
            <span className="text-xs text-mute">{t.admin.imageHint}</span>
          </div>

          <input
            placeholder={t.admin.imageUrlPh}
            {...register("imageUrl")}
            className="mt-3 w-full rounded-lg border border-line bg-white px-3 py-2 text-xs outline-none focus:border-gold"
          />

          {previewSrc && (
            <div className="mt-4 overflow-hidden rounded-xl border border-line bg-black/90 p-2">
              <img
                src={previewSrc}
                alt="Daily Rate Preview"
                className="mx-auto max-h-72 w-full object-contain"
              />
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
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
            {t.admin.rateNoteLabel}
          </label>
          <input
            placeholder={t.admin.rateNotePh}
            {...register("note")}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-mute">
            {t.admin.rateGoldLabel}
          </label>
          <input
            placeholder={t.admin.rateGoldPh}
            {...register("goldRate")}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-mute">
            {t.admin.rateSilverLabel}
          </label>
          <input
            placeholder={t.admin.rateSilverPh}
            {...register("silverRate")}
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
          disabled={saveMutation.isPending || uploadMutation.isPending}
          className="rounded-xl bg-gold px-6 py-2.5 text-sm font-bold text-ink transition hover:bg-gold-light disabled:opacity-60"
        >
          {saveMutation.isPending ? t.admin.saving : t.admin.rateSaveBtn}
        </button>
      </div>
    </form>
  );
}

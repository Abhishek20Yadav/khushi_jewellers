import { zodResolver } from "@hookform/resolvers/zod";
import { MessageCircle, PhoneCall } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  buildTelUrl,
  buildWhatsAppUrl,
  useShopSettingsQuery,
  useUpdateShopSettingsMutation,
} from "@/features/settings/api/settingsQueries";
import { useTranslation } from "@/lib/i18n";

const settingsSchema = z.object({
  ownerName: z.string().trim().max(120).optional().default(""),
  phone: z
    .string()
    .trim()
    .max(20)
    .refine((v) => !v || /^[0-9+\-\s]{10,15}$/.test(v), "Enter a valid 10-digit phone number")
    .optional()
    .default(""),
  whatsapp: z
    .string()
    .trim()
    .max(20)
    .refine((v) => !v || /^[0-9+\-\s]{10,15}$/.test(v), "Enter a valid 10-digit WhatsApp number")
    .optional()
    .default(""),
  timings: z.string().trim().max(120).optional().default(""),
  address: z.string().trim().max(240).optional().default(""),
});

export function AdminContactTab() {
  const { t } = useTranslation();
  const { data: settings } = useShopSettingsQuery();
  const saveMutation = useUpdateShopSettingsMutation();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      ownerName: "प्रो. विकास सोनी जी",
      phone: "",
      whatsapp: "",
      timings: "सुबह 10:00 – रात 8:00 बजे तक",
      address: "सेमरी सरेनी रोड, महरानीगंज, रायबरेली",
    },
  });

  useEffect(() => {
    if (settings) {
      reset({
        ownerName: settings.ownerName || "प्रो. विकास सोनी जी",
        phone: settings.phone || "",
        whatsapp: settings.whatsapp || "",
        timings: settings.timings || "सुबह 10:00 – रात 8:00 बजे तक",
        address: settings.address || "सेमरी सरेनी रोड, महरानीगंज, रायबरेली",
      });
    }
  }, [settings, reset]);

  const watchedPhone = watch("phone");
  const watchedWhatsapp = watch("whatsapp") || watchedPhone;
  const telUrl = buildTelUrl(watchedPhone);
  const waUrl = buildWhatsAppUrl(watchedWhatsapp, "Namaste, test enquiry from Khushi Jewellers.");

  return (
    <form
      onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
      className="space-y-5 rounded-2xl border border-line bg-white p-5 shadow-xs"
    >
      <div>
        <h3 className="font-display text-xl text-wine">{t.contact.adminHeading}</h3>
        <p className="mt-1 text-sm text-mute">{t.contact.adminSub}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-mute">
            {t.contact.ownerNameLabel}
          </label>
          <input
            placeholder={t.contact.ownerNamePh}
            {...register("ownerName")}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-mute">
            {t.contact.timingsLabel}
          </label>
          <input
            placeholder={t.contact.timingsPh}
            {...register("timings")}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-wine">
            {t.contact.phoneLabel}
          </label>
          <input
            type="tel"
            placeholder={t.contact.phonePh}
            {...register("phone")}
            className="w-full rounded-lg border border-gold/70 bg-ivory/40 px-3 py-2 text-sm font-semibold outline-none focus:border-gold"
          />
          {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-mute">
            {t.contact.whatsappLabel}
          </label>
          <input
            type="tel"
            placeholder={t.contact.whatsappPh}
            {...register("whatsapp")}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
          />
          {errors.whatsapp && (
            <p className="mt-1 text-xs text-rose-600">{errors.whatsapp.message}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-mute">
            {t.contact.addressLabel}
          </label>
          <input
            placeholder={t.contact.addressPh}
            {...register("address")}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
          />
        </div>
      </div>

      {(telUrl || waUrl) && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5">
          <p className="mb-2 text-xs font-semibold text-emerald-900">
            ग्राहकों को ऐसे बटन दिखेंगे (Preview):
          </p>
          <div className="flex flex-wrap gap-2">
            {telUrl && (
              <a
                href={telUrl}
                className="inline-flex items-center gap-1.5 rounded-xl bg-wine px-4 py-2 text-xs font-bold text-white"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                {t.contact.callBtn} ({watchedPhone})
              </a>
            )}
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {t.contact.whatsappBtn}
              </a>
            )}
          </div>
        </div>
      )}

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={saveMutation.isPending}
          className="rounded-xl bg-gold px-6 py-2.5 text-sm font-bold text-ink transition hover:bg-gold-light disabled:opacity-60"
        >
          {saveMutation.isPending ? t.admin.saving : t.contact.saveBtn}
        </button>
      </div>
    </form>
  );
}

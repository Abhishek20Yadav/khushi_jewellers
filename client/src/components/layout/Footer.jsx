import { Clock, MessageCircle, PhoneCall } from "lucide-react";
import {
  buildTelUrl,
  buildWhatsAppUrl,
  useShopSettingsQuery,
} from "@/features/settings/api/settingsQueries";
import { useTranslation } from "@/lib/i18n";

export function Footer() {
  const { t } = useTranslation();
  const { data: shop } = useShopSettingsQuery();

  const telUrl = buildTelUrl(shop?.phone);
  const waUrl = buildWhatsAppUrl(
    shop?.whatsapp || shop?.phone,
    "Namaste, mujhe Khushi Jewellers se jankari chahiye."
  );

  return (
    <footer className="mt-12 bg-wine px-6 py-8 text-center text-sm text-white">
      <p className="font-display text-lg text-gold">{t.brand.fullTitle}</p>
      <p className="mt-1 text-white/90">{shop?.address || t.brand.addressLine}</p>
      {shop?.timings && (
        <p className="mt-1 inline-flex items-center justify-center gap-1 text-xs text-white/80">
          <Clock className="h-3.5 w-3.5 text-gold" />
          {t.contact.timingsPrefix} {shop.timings}
        </p>
      )}

      {(telUrl || waUrl) && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          {telUrl && (
            <a
              href={telUrl}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gold px-4 py-2 text-xs font-bold text-ink transition hover:bg-gold-light"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              {t.contact.callBtn} ({shop.phone})
            </a>
          )}
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {t.contact.whatsappBtn}
            </a>
          )}
        </div>
      )}

      <p className="mt-4 text-xs text-white/65">
        © {new Date().getFullYear()} {t.brand.copyright}
      </p>
    </footer>
  );
}

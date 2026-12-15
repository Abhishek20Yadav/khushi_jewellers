import { useTranslation } from "@/lib/i18n";

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="mt-12 bg-wine px-6 py-7 text-center text-sm text-white">
      <p className="font-display text-base text-gold">{t.brand.fullTitle}</p>
      <p className="mt-1 text-white/90">{t.brand.addressLine}</p>
      <p className="mt-2 text-xs text-white/65">
        © {new Date().getFullYear()} {t.brand.copyright}
      </p>
    </footer>
  );
}

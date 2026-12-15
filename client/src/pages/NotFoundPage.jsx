import { Gem } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "@/lib/i18n";

export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <section className="mx-auto flex max-w-lg flex-col items-center justify-center px-6 py-20 text-center">
      <div className="rounded-full bg-white p-4 text-wine shadow-xs">
        <Gem className="h-10 w-10" />
      </div>
      <h1 className="mt-4 font-display text-3xl text-wine">{t.notFound.title}</h1>
      <p className="mt-2 text-sm text-mute">{t.notFound.desc}</p>
      <Link
        to="/"
        className="mt-6 rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-ink hover:bg-gold-light"
      >
        {t.notFound.homeBtn}
      </Link>
    </section>
  );
}

import { Banknote, CheckCircle2, Gift, MapPin, PhoneCall, ShoppingBag } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

export function HeroSection({ onShopAll, onShopBridal }) {
  const { t } = useTranslation();

  return (
    <>
      <section className="relative overflow-hidden bg-[radial-gradient(circle_at_20%_20%,var(--color-wine-light),var(--color-wine))] px-6 py-10 text-white md:py-14">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-8 md:gap-10">
          <div className="relative shrink-0">
            <div className="absolute -inset-2 rounded-2xl bg-gold/20 blur-xl" />
            <img
              src="/logo-gold.png"
              alt={t.brand.fullTitle}
              className="relative w-48 rounded-2xl bg-white p-2 shadow-2xl md:w-68"
            />
          </div>

          <div className="max-w-lg text-center md:text-left">
            <p className="text-xs font-semibold tracking-[0.14em] text-gold uppercase">
              {t.hero.eyebrow}
            </p>
            <h1 className="mt-2 font-display text-3xl leading-tight sm:text-4xl lg:text-5xl">
              {t.hero.heading}
            </h1>
            <p className="mt-2 text-sm text-white/85">{t.brand.locationShort}</p>
            <p className="mt-1 text-lg font-medium text-gold">{t.brand.tagline}</p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 md:justify-start">
              <button
                type="button"
                onClick={onShopAll}
                className="rounded-xl bg-gold px-6 py-3 text-sm font-bold text-ink shadow-md transition hover:bg-gold-light"
              >
                {t.hero.shopAll}
              </button>
              <button
                type="button"
                onClick={onShopBridal}
                className="rounded-xl border border-white/75 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                {t.hero.bridalSets}
              </button>
            </div>

            <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-white/95 md:justify-start">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-gold" /> {t.hero.trustQuality}
              </li>
              <li className="flex items-center gap-1.5">
                <Gift className="h-4 w-4 text-gold" /> {t.hero.trustGift}
              </li>
              <li className="flex items-center gap-1.5">
                <Banknote className="h-4 w-4 text-gold" /> {t.hero.trustCod}
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-white/85 px-4 py-4">
        <div className="mx-auto max-w-6xl">
          <p className="mb-3 text-center text-xs font-semibold tracking-wide text-wine uppercase sm:text-left">
            {t.hero.howTitle}
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-xl border border-line/80 bg-ivory/70 px-3.5 py-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-wine text-gold">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-ink">{t.hero.step1Title}</p>
                <p className="text-xs text-mute">{t.hero.step1Desc}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-line/80 bg-ivory/70 px-3.5 py-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-wine text-gold">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-ink">{t.hero.step2Title}</p>
                <p className="text-xs text-mute">{t.hero.step2Desc}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-line/80 bg-ivory/70 px-3.5 py-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-wine text-gold">
                <PhoneCall className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-ink">{t.hero.step3Title}</p>
                <p className="text-xs text-mute">{t.hero.step3Desc}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

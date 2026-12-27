import { Gem } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { useProductsQuery } from "@/features/products/api/productQueries";
import { CategoryChips } from "@/features/products/components/CategoryChips";
import { HeroSection } from "@/features/products/components/HeroSection";
import { ProductCard } from "@/features/products/components/ProductCard";
import { ProductDetailModal } from "@/features/products/components/ProductDetailModal";
import { DailyRateBanner } from "@/features/rates/components/DailyRateBanner";
import { useTranslation } from "@/lib/i18n";
import { useUiStore } from "@/stores/useUiStore";

export function HomePage() {
  const searchQuery = useUiStore((s) => s.searchQuery);
  const setSearchQuery = useUiStore((s) => s.setSearchQuery);
  const { t } = useTranslation();

  const [selectedType, setSelectedType] = useState("");
  const [sort, setSort] = useState("featured");
  const [debouncedQ, setDebouncedQ] = useState(searchQuery);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(searchQuery.trim()), 220);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data, isLoading, isError, refetch } = useProductsQuery({
    type: selectedType || undefined,
    q: debouncedQ || undefined,
    sort,
    limit: 100,
  });

  const products = data?.products ?? [];
  const categories = useMemo(() => data?.categories ?? [], [data?.categories]);
  const totalCatalogueCount = useMemo(
    () => categories.reduce((sum, c) => sum + c.count, 0),
    [categories]
  );

  const scrollToShop = (type = "") => {
    setSelectedType(type);
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <HeroSection
        onShopAll={() => scrollToShop("")}
        onShopBridal={() => scrollToShop("Bridal Sets")}
      />

      <DailyRateBanner />

      <section id="shop" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <CategoryChips
          categories={categories}
          totalCount={totalCatalogueCount}
          selectedType={selectedType}
          onSelectType={setSelectedType}
        />

        <div className="my-5 flex flex-wrap items-center justify-between gap-3 text-sm text-mute">
          <span>
            {isLoading
              ? t.shop.loading
              : `${products.length} ${products.length === 1 ? t.shop.itemSingular : t.shop.itemPlural}`}
          </span>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs font-medium text-mute">
              {t.shop.sortBy}
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm text-ink outline-none focus:border-gold"
            >
              <option value="featured">{t.shop.sortFeatured}</option>
              <option value="price_asc">{t.shop.sortPriceAsc}</option>
              <option value="price_desc">{t.shop.sortPriceDesc}</option>
              <option value="newest">{t.shop.sortNewest}</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="h-64 animate-pulse rounded-2xl border border-line bg-white p-3"
              >
                <div className="h-32 rounded-xl bg-ivory" />
                <div className="mt-3 h-3 w-1/3 rounded bg-ivory" />
                <div className="mt-2 h-4 w-4/5 rounded bg-ivory" />
                <div className="mt-6 h-8 rounded-lg bg-ivory" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <EmptyState
            icon={<Gem className="h-10 w-10 text-wine" />}
            title={t.shop.errorTitle}
            description={t.shop.errorDesc}
            action={
              <button
                type="button"
                onClick={() => void refetch()}
                className="rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-ink"
              >
                {t.shop.retry}
              </button>
            }
          />
        ) : products.length === 0 ? (
          <EmptyState
            icon={<Gem className="h-10 w-10 text-wine" />}
            title={t.shop.emptyTitle}
            description={t.shop.emptyDesc}
            action={
              <button
                type="button"
                onClick={() => {
                  setSelectedType("");
                  setSearchQuery("");
                }}
                className="rounded-lg bg-wine px-4 py-2 text-sm font-medium text-white"
              >
                {t.shop.resetFilters}
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        )}
      </section>

      <ProductDetailModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </>
  );
}

import { AlertTriangle, ArrowLeft, Boxes, IndianRupee, PackageCheck } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AdminContactTab } from "@/features/admin/components/AdminContactTab";
import { AdminOrdersTab } from "@/features/admin/components/AdminOrdersTab";
import { AdminProductsTab } from "@/features/admin/components/AdminProductsTab";
import { AdminRateTab } from "@/features/admin/components/AdminRateTab";
import { useAdminOrdersQuery } from "@/features/orders/api/orderQueries";
import { useProductsQuery } from "@/features/products/api/productQueries";
import { formatINR } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";

export function AdminDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab");
  const [tab, setTab] = useState(
    initialTab === "orders" || initialTab === "rates" || initialTab === "contact"
      ? initialTab
      : "products"
  );
  const [statusFilter, setStatusFilter] = useState(undefined);
  const { t } = useTranslation();

  const productsQuery = useProductsQuery({ limit: 100 });
  const ordersQuery = useAdminOrdersQuery(statusFilter);

  const products = productsQuery.data?.products ?? [];
  const orders = ordersQuery.data?.orders ?? [];
  const totalRevenue = ordersQuery.data?.summary.totalRevenue ?? 0;
  const outOfStockCount = products.filter((p) => p.stock < 1).length;

  const selectTab = (nextTab) => {
    setTab(nextTab);
    setSearchParams(nextTab === "products" ? {} : { tab: nextTab }, { replace: true });
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-mute hover:text-wine"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> {t.admin.backToStorefront}
          </Link>
          <h1 className="mt-1 font-display text-2xl text-wine sm:text-3xl">{t.admin.title}</h1>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-line bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-mute">
            <span>{t.admin.statsProducts}</span>
            <Boxes className="h-4 w-4 text-wine" />
          </div>
          <p className="mt-1 font-display text-2xl text-wine">{products.length}</p>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-mute">
            <span>{t.admin.statsOrders}</span>
            <PackageCheck className="h-4 w-4 text-wine" />
          </div>
          <p className="mt-1 font-display text-2xl text-wine">{orders.length}</p>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-mute">
            <span>{t.admin.statsRevenue}</span>
            <IndianRupee className="h-4 w-4 text-wine" />
          </div>
          <p className="mt-1 font-display text-2xl text-wine">{formatINR(totalRevenue)}</p>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-mute">
            <span>{t.admin.statsOutOfStock}</span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-1 font-display text-2xl text-rose-700">{outOfStockCount}</p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => selectTab("products")}
          className={`rounded-full border px-5 py-2 text-sm font-medium transition ${
            tab === "products"
              ? "border-wine bg-wine text-white"
              : "border-line bg-white text-ink hover:border-wine/40"
          }`}
        >
          {t.admin.tabProducts}
        </button>
        <button
          type="button"
          onClick={() => selectTab("orders")}
          className={`rounded-full border px-5 py-2 text-sm font-medium transition ${
            tab === "orders"
              ? "border-wine bg-wine text-white"
              : "border-line bg-white text-ink hover:border-wine/40"
          }`}
        >
          {t.admin.tabOrders}
        </button>
        <button
          type="button"
          onClick={() => selectTab("rates")}
          className={`rounded-full border px-5 py-2 text-sm font-medium transition ${
            tab === "rates"
              ? "border-wine bg-wine text-white"
              : "border-line bg-white text-ink hover:border-wine/40"
          }`}
        >
          {t.admin.tabRates}
        </button>
        <button
          type="button"
          onClick={() => selectTab("contact")}
          className={`rounded-full border px-5 py-2 text-sm font-medium transition ${
            tab === "contact"
              ? "border-wine bg-wine text-white"
              : "border-line bg-white text-ink hover:border-wine/40"
          }`}
        >
          {t.contact.tabLabel}
        </button>
      </div>

      {tab === "products" ? (
        <AdminProductsTab products={products} />
      ) : tab === "orders" ? (
        <AdminOrdersTab
          orders={orders}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
        />
      ) : tab === "rates" ? (
        <AdminRateTab />
      ) : (
        <AdminContactTab />
      )}
    </section>
  );
}

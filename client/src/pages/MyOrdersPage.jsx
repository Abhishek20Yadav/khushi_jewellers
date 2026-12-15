import { ArrowLeft, Package } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductImage } from "@/components/ui/ProductImage";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useMyOrdersQuery } from "@/features/orders/api/orderQueries";
import { formatDateIN, formatINR } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";

export function MyOrdersPage() {
  const { data: orders, isLoading, isError } = useMyOrdersQuery(true);
  const { t } = useTranslation();

  return (
    <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-mute hover:text-wine"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> {t.orders.backToStore}
          </Link>
          <h1 className="mt-1 font-display text-2xl text-wine sm:text-3xl">{t.orders.title}</h1>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-line bg-white" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          icon={<Package className="h-10 w-10 text-wine" />}
          title={t.orders.loadErrorTitle}
          description={t.orders.loadErrorDesc}
        />
      ) : !orders || orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-10 w-10 text-wine" />}
          title={t.orders.emptyTitle}
          description={t.orders.emptyDesc}
          action={
            <Link
              to="/"
              className="inline-block rounded-lg bg-gold px-5 py-2 text-sm font-semibold text-ink"
            >
              {t.orders.browseBtn}
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order._id}
              className="rounded-2xl border border-line bg-white p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/60 pb-3">
                <div>
                  <span className="font-semibold text-wine">{order.orderNumber}</span>
                  <span className="ml-2 text-xs text-mute">
                    {t.orders.placedOn} {formatDateIN(order.createdAt, true)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-base font-bold text-ink">{formatINR(order.total)}</span>
                  <StatusBadge status={order.status} />
                </div>
              </div>

              <ul className="mt-3 space-y-2 text-sm text-ink">
                {order.items.map((item, idx) => (
                  <li key={`${item.product}-${idx}`} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-ivory">
                        <ProductImage image={item.image} alt={item.name} />
                      </div>
                      <span>
                        {item.qty} × {item.name}
                      </span>
                    </div>
                    <span className="font-medium text-mute">
                      {formatINR(item.price * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 border-t border-line/40 pt-2.5 text-xs text-mute">
                {t.orders.deliveryTo} <span className="text-ink">{order.address}</span> ·{" "}
                {t.orders.phone} <span className="text-ink">{order.phone}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

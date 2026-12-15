import { StatusBadge } from "@/components/ui/StatusBadge";
import { useUpdateOrderStatusMutation } from "@/features/orders/api/orderQueries";
import { ORDER_STATUSES } from "@/lib/constants";
import { formatDateIN, formatINR } from "@/lib/format";
import { formatTemplate, useTranslation } from "@/lib/i18n";

export function AdminOrdersTab({ orders, statusFilter, onStatusFilterChange }) {
  const updateStatusMutation = useUpdateOrderStatusMutation();
  const { t, statusLabel } = useTranslation();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg text-ink">
          {formatTemplate(t.admin.customerOrdersCount, { count: orders.length })}
        </h3>
        <select
          value={statusFilter ?? ""}
          onChange={(e) => onStatusFilterChange(e.target.value || undefined)}
          className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm outline-none focus:border-gold"
        >
          <option value="">{t.admin.allStatuses}</option>
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {statusLabel(status)}
            </option>
          ))}
        </select>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-8 text-center text-sm text-mute">
          {t.admin.noOrders}
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const customer =
              typeof order.user === "object" && order.user !== null ? order.user : null;

            return (
              <div
                key={order._id}
                className="rounded-2xl border border-line bg-white p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/60 pb-2.5">
                  <div>
                    <span className="font-semibold text-wine">{order.orderNumber}</span>
                    <span className="ml-2 text-xs text-mute">
                      {formatDateIN(order.createdAt, true)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-ink">{formatINR(order.total)}</span>
                    <StatusBadge status={order.status} />
                  </div>
                </div>

                <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-ink">
                      <span className="font-medium">{t.admin.customerLabel}</span>{" "}
                      {customer ? `${customer.name} (${customer.email})` : t.admin.customerFallback}
                    </p>
                    <p className="text-ink">
                      <span className="font-medium">{t.admin.phoneLabel}</span> {order.phone}
                    </p>
                    <p className="text-mute">
                      <span className="font-medium text-ink">{t.admin.addressLabel}</span>{" "}
                      {order.address}
                    </p>
                    {order.notes && (
                      <p className="text-xs text-wine">
                        {t.admin.noteLabel} {order.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col justify-between gap-3 sm:items-end">
                    <p className="text-xs text-mute sm:text-right">
                      {order.items.map((item) => `${item.qty} × ${item.name}`).join(", ")}
                    </p>
                    <select
                      value={order.status}
                      disabled={updateStatusMutation.isPending || order.status === "Cancelled"}
                      onChange={(e) =>
                        updateStatusMutation.mutate({
                          id: order._id,
                          status: e.target.value,
                        })
                      }
                      aria-label={`Change status for ${order.orderNumber}`}
                      className="rounded-lg border border-line bg-ivory px-3 py-1.5 text-sm font-medium text-ink outline-none focus:border-gold disabled:opacity-60"
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {statusLabel(status)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

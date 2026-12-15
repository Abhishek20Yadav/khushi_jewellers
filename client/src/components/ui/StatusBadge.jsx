import { useTranslation } from "@/lib/i18n";

const STATUS_STYLES = {
  Placed: "bg-amber-50 text-amber-800 border-amber-200",
  Confirmed: "bg-sky-50 text-sky-800 border-sky-200",
  Shipped: "bg-indigo-50 text-indigo-800 border-indigo-200",
  Delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Cancelled: "bg-rose-50 text-rose-800 border-rose-200",
};

export function StatusBadge({ status }) {
  const { statusLabel } = useTranslation();

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        STATUS_STYLES[status] || "bg-stone-100 text-stone-700 border-stone-200"
      }`}
    >
      {statusLabel(status)}
    </span>
  );
}

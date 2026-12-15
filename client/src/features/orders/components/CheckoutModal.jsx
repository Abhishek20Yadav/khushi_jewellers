import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { Modal } from "@/components/ui/Modal";
import { useCreateOrderMutation } from "@/features/orders/api/orderQueries";
import { formatINR } from "@/lib/format";
import { formatTemplate, useTranslation } from "@/lib/i18n";
import { useCartStore } from "@/stores/useCartStore";
import { useUiStore } from "@/stores/useUiStore";

const checkoutSchema = z.object({
  address: z.string().trim().min(6, "Please enter your complete delivery address").max(400),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,15}$/, "Enter a valid 10-digit mobile number"),
  notes: z.string().trim().max(300).optional(),
});

export function CheckoutModal() {
  const navigate = useNavigate();
  const isOpen = useUiStore((s) => s.isCheckoutOpen);
  const setOpen = useUiStore((s) => s.setCheckoutOpen);
  const setCartOpen = useUiStore((s) => s.setCartOpen);
  const { t } = useTranslation();

  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
  });

  const orderMutation = useCreateOrderMutation(() => {
    clearCart();
    reset();
    setOpen(false);
    setCartOpen(false);
    navigate("/orders");
  });

  const onSubmit = (values) => {
    orderMutation.mutate({
      ...values,
      items: items.map((i) => ({ id: i.productId, qty: i.qty })),
    });
  };

  return (
    <Modal
      open={isOpen}
      onClose={() => setOpen(false)}
      title={formatTemplate(t.checkout.title, { total: formatINR(total) })}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="rounded-xl border border-line bg-ivory px-3.5 py-2.5 text-xs text-ink">
          <span className="font-semibold">{t.checkout.codBannerTitle}</span>{" "}
          {t.checkout.codBannerBody}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">{t.checkout.addressLabel}</label>
          <textarea
            rows={3}
            placeholder={t.checkout.addressPlaceholder}
            {...register("address")}
            className="w-full rounded-lg border border-line px-3.5 py-2.5 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
          />
          {errors.address && <p className="mt-1 text-xs text-rose-600">{errors.address.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">{t.checkout.phoneLabel}</label>
          <input
            type="tel"
            autoComplete="tel"
            placeholder={t.checkout.phonePlaceholder}
            {...register("phone")}
            className="w-full rounded-lg border border-line px-3.5 py-2.5 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
          />
          {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">
            {t.checkout.notesLabel}{" "}
            <span className="text-mute">{t.checkout.optional}</span>
          </label>
          <input
            type="text"
            placeholder={t.checkout.notesPlaceholder}
            {...register("notes")}
            className="w-full rounded-lg border border-line px-3.5 py-2.5 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
          />
        </div>

        <button
          type="submit"
          disabled={orderMutation.isPending || items.length === 0}
          className="w-full rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-ink transition hover:bg-gold-light disabled:opacity-60"
        >
          {orderMutation.isPending ? t.checkout.placing : t.checkout.placeOrder}
        </button>
      </form>
    </Modal>
  );
}

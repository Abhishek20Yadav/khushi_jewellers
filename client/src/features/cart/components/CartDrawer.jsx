import { Gem, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import { ProductImage } from "@/components/ui/ProductImage";
import { formatINR } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import { useAuthStore } from "@/stores/useAuthStore";
import { useCartStore } from "@/stores/useCartStore";
import { useUiStore } from "@/stores/useUiStore";

export function CartDrawer() {
  const isOpen = useUiStore((s) => s.isCartOpen);
  const setOpen = useUiStore((s) => s.setCartOpen);
  const setAuthModalOpen = useUiStore((s) => s.setAuthModalOpen);
  const setCheckoutOpen = useUiStore((s) => s.setCheckoutOpen);

  const user = useAuthStore((s) => s.user);
  const items = useCartStore((s) => s.items);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);
  const { t, categoryLabel } = useTranslation();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, setOpen]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const mrpTotal = items.reduce((sum, item) => sum + item.mrp * item.qty, 0);
  const totalSavings = Math.max(0, mrpTotal - subtotal);

  const handleCheckoutClick = () => {
    setOpen(false);
    if (!user) {
      setAuthModalOpen(true);
    } else {
      setCheckoutOpen(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setOpen(false)} />
      <aside
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        aria-label={t.cart.title}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-wine" />
            <h2 className="font-display text-xl text-wine">{t.cart.title}</h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t.product.close}
            className="rounded-lg p-1.5 text-mute transition hover:bg-ivory hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-3 rounded-full bg-ivory p-4 text-wine">
                <Gem className="h-8 w-8" />
              </div>
              <p className="font-display text-lg text-ink">{t.cart.emptyTitle}</p>
              <p className="mt-1 text-sm text-mute">{t.cart.emptyDesc}</p>
            </div>
          ) : (
            <ul className="divide-y divide-line/70">
              {items.map((item) => (
                <li key={item.productId} className="flex items-center gap-3 py-3.5">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-[#fff4ea] to-[#f7e3ea]">
                    <ProductImage image={item.image} type={item.type} alt={item.name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-ink">{item.name}</p>
                    <p className="text-xs text-mute">
                      {formatINR(item.price)} {t.cart.each} · {categoryLabel(item.type)}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, -1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-line text-ink hover:bg-ivory"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-semibold">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-line text-ink hover:bg-ivory"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        aria-label={`Remove ${item.name}`}
                        className="ml-2 rounded p-1 text-mute hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="text-right font-semibold text-ink">
                    {formatINR(item.price * item.qty)}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-3 border-t border-line bg-ivory/70 px-5 py-4">
            {totalSavings > 0 && (
              <div className="flex items-center justify-between text-xs font-medium text-emerald-700">
                <span>{t.cart.savings}</span>
                <span>−{formatINR(totalSavings)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-lg font-bold text-ink">
              <span className="font-display">{t.cart.subtotal}</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <button
              type="button"
              onClick={handleCheckoutClick}
              className="w-full rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-ink shadow-sm transition hover:bg-gold-light"
            >
              {user ? t.cart.checkout : t.cart.loginToCheckout}
            </button>
            <p className="text-center text-xs text-mute">{t.cart.codNote}</p>
          </div>
        )}
      </aside>
    </div>
  );
}

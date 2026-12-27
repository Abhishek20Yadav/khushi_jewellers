import { toast } from "sonner";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { isNonFixedPrice } from "@/lib/format";
import { formatTemplate, getTranslation } from "@/lib/i18n";
import { useLanguageStore } from "@/stores/useLanguageStore";

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product) => {
        const t = getTranslation(useLanguageStore.getState().lang);
        if (isNonFixedPrice(product)) {
          toast.info(t.product.priceTbdToast);
          return;
        }
        if (product.stock < 1) {
          toast.error(t.cart.outOfStockToast);
          return;
        }
        const existing = get().items.find((i) => i.productId === product._id);
        const maxQty = Math.min(product.stock, 10);

        if (existing) {
          if (existing.qty >= maxQty) {
            toast.info(formatTemplate(t.cart.maxQtyToast, { max: maxQty }));
            return;
          }
          set({
            items: get().items.map((i) =>
              i.productId === product._id
                ? { ...i, qty: i.qty + 1, stock: product.stock, image: product.image || i.image || "" }
                : i
            ),
          });
        } else {
          set({
            items: [
              ...get().items,
              {
                productId: product._id,
                name: product.name,
                type: product.type,
                image: product.image || "",
                icon: product.icon,
                price: product.price,
                mrp: product.mrp,
                stock: product.stock,
                qty: 1,
              },
            ],
          });
        }
        toast.success(formatTemplate(t.cart.addedToast, { name: product.name }));
      },
      updateQty: (productId, delta) => {
        set({
          items: get()
            .items.map((item) => {
              if (item.productId !== productId) return item;
              const maxQty = Math.min(item.stock || 10, 10);
              const nextQty = Math.min(item.qty + delta, maxQty);
              return { ...item, qty: nextQty };
            })
            .filter((item) => item.qty > 0),
        });
      },
      removeItem: (productId) => {
        set({ items: get().items.filter((item) => item.productId !== productId) });
      },
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "khushi-cart",
    }
  )
);

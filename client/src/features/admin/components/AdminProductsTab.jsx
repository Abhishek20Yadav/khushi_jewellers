import { Pencil, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { ProductImage } from "@/components/ui/ProductImage";
import { useDeleteProductMutation } from "@/features/products/api/productQueries";
import { formatProductPrice } from "@/lib/format";
import { formatTemplate, useTranslation } from "@/lib/i18n";
import { AdminProductForm } from "./AdminProductForm";

export function AdminProductsTab({ products }) {
  const [editingProduct, setEditingProduct] = useState(null);
  const [search, setSearch] = useState("");
  const deleteMutation = useDeleteProductMutation();
  const { lang, t, categoryLabel } = useTranslation();

  const existingTypes = useMemo(
    () => Array.from(new Set(products.map((p) => p.type))).sort(),
    [products]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.type.toLowerCase().includes(q)
    );
  }, [products, search]);

  const handleDelete = (product) => {
    if (!window.confirm(formatTemplate(t.admin.deleteConfirm, { name: product.name }))) return;
    deleteMutation.mutate(product._id);
  };

  return (
    <div className="space-y-6">
      <AdminProductForm
        editingProduct={editingProduct}
        existingTypes={existingTypes}
        onCancelEdit={() => setEditingProduct(null)}
      />

      <div className="rounded-2xl border border-line bg-white p-4 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg text-ink">
            {formatTemplate(t.admin.catalogueCount, { count: filtered.length })}
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-mute" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.admin.filterCataloguePh}
              className="w-full rounded-lg border border-line py-1.5 pr-3 pl-9 text-sm outline-none focus:border-gold"
            />
          </div>
        </div>

        <div className="divide-y divide-line/60">
          {filtered.map((product) => (
            <div
              key={product._id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-line/60 bg-ivory">
                  <ProductImage
                    image={product.image}
                    type={product.type}
                    alt={product.name}
                  />
                </div>
                <div>
                  <p className="font-medium text-ink">
                    {product.name}{" "}
                    {product.featured && (
                      <span className="ml-1 rounded bg-gold/20 px-1.5 py-0.5 text-[10px] font-semibold text-wine">
                        {t.product.bestseller}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-mute">
                    {categoryLabel(product.type)} · {formatProductPrice(product, lang)} ·{" "}
                    {t.admin.stockLabel}{" "}
                    <span className={product.stock <= 5 ? "font-semibold text-rose-700" : ""}>
                      {product.stock}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(product);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink hover:bg-ivory"
                >
                  <Pencil className="h-3.5 w-3.5" /> {t.admin.editBtn}
                </button>
                <button
                  type="button"
                  disabled={deleteMutation.isPending}
                  onClick={() => handleDelete(product)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> {t.admin.deleteBtn}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

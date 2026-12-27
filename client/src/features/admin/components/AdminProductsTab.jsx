import { Pencil, Search, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { ProductImage } from "@/components/ui/ProductImage";
import {
  useBulkDeleteProductsMutation,
  useDeleteProductMutation,
} from "@/features/products/api/productQueries";
import { formatProductPrice } from "@/lib/format";
import { formatTemplate, useTranslation } from "@/lib/i18n";
import { AdminProductForm } from "./AdminProductForm";

export function AdminProductsTab({ products }) {
  const [editingProduct, setEditingProduct] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const deleteMutation = useDeleteProductMutation();
  const bulkDeleteMutation = useBulkDeleteProductsMutation();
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

  const validSelectedIds = useMemo(
    () => Array.from(selectedIds).filter((id) => products.some((p) => p._id === id)),
    [selectedIds, products]
  );

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((p) => selectedIds.has(p._id));

  const toggleOne = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAllFiltered = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allFilteredSelected) {
        filtered.forEach((p) => next.delete(p._id));
      } else {
        filtered.forEach((p) => next.add(p._id));
      }
      return next;
    });
  };

  const clearSelection = () => setSelectedIds(new Set());

  const handleDelete = (product) => {
    if (!window.confirm(formatTemplate(t.admin.deleteConfirm, { name: product.name }))) return;
    deleteMutation.mutate(product._id, {
      onSuccess: () => {
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(product._id);
          return next;
        });
      },
    });
  };

  const handleBulkDelete = () => {
    if (validSelectedIds.length === 0) return;
    const ok = window.confirm(
      formatTemplate(t.admin.bulkDeleteConfirm, { count: validSelectedIds.length })
    );
    if (!ok) return;
    bulkDeleteMutation.mutate(validSelectedIds, {
      onSuccess: () => {
        clearSelection();
        if (editingProduct && validSelectedIds.includes(editingProduct._id)) {
          setEditingProduct(null);
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <AdminProductForm
        editingProduct={editingProduct}
        existingTypes={existingTypes}
        onCancelEdit={() => setEditingProduct(null)}
      />

      <div className="rounded-2xl border border-line bg-white p-4 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={allFilteredSelected}
                onChange={toggleSelectAllFiltered}
                disabled={filtered.length === 0}
                className="h-4 w-4 rounded accent-wine"
              />
              <span>{t.admin.selectAll}</span>
            </label>
            <h3 className="font-display text-lg text-ink">
              {formatTemplate(t.admin.catalogueCount, { count: filtered.length })}
            </h3>
          </div>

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

        {/* Bulk delete action bar */}
        {validSelectedIds.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5">
            <span className="text-sm font-semibold text-rose-900">
              {formatTemplate(t.admin.selectedCount, { count: validSelectedIds.length })}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearSelection}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-ink hover:bg-ivory"
              >
                <X className="h-3.5 w-3.5" />
                {t.admin.clearSelection}
              </button>
              <button
                type="button"
                disabled={bulkDeleteMutation.isPending}
                onClick={handleBulkDelete}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {bulkDeleteMutation.isPending
                  ? t.admin.deleting
                  : formatTemplate(t.admin.deleteSelectedBtn, { count: validSelectedIds.length })}
              </button>
            </div>
          </div>
        )}

        <div className="divide-y divide-line/60">
          {filtered.map((product) => {
            const isSelected = selectedIds.has(product._id);
            return (
              <div
                key={product._id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-lg px-2 py-3 transition ${
                  isSelected ? "bg-rose-50/60" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleOne(product._id)}
                    aria-label={product.name}
                    className="h-4 w-4 shrink-0 rounded accent-wine"
                  />
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-line/60 bg-ivory">
                    <ProductImage
                      image={product.image}
                      type={product.type}
                      alt={product.name}
                      className="h-full w-full object-contain p-0.5"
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
            );
          })}
        </div>
      </div>
    </div>
  );
}

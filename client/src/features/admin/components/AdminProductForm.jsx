import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, X } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ProductImage } from "@/components/ui/ProductImage";
import {
  useCreateProductMutation,
  useUpdateProductMutation,
  useUploadProductImageMutation,
} from "@/features/products/api/productQueries";
import { formatProductPrice, isPriceRange, isPriceTBD } from "@/lib/format";
import { formatTemplate, useTranslation } from "@/lib/i18n";

const numOrNull = (v) =>
  v === "" || v === undefined || v === null || Number.isNaN(Number(v)) ? null : Number(v);

const productFormSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(140),
  type: z.string().trim().min(2, "Category type is required").max(60),
  priceMode: z.enum(["range", "fixed", "tbd"]).default("range"),
  priceMin: z.preprocess(numOrNull, z.number().min(0).nullable().optional()),
  priceMax: z.preprocess(numOrNull, z.number().min(0).nullable().optional()),
  price: z.preprocess(numOrNull, z.number().min(0).nullable().optional()),
  mrp: z.preprocess(numOrNull, z.number().min(0).nullable().optional()),
  image: z.string().trim().max(500).optional().default(""),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative").default(1),
  description: z.string().trim().max(1000).default(""),
  featured: z.boolean().default(false),
});

const DEFAULT_VALUES = {
  name: "",
  type: "",
  priceMode: "range",
  priceMin: "",
  priceMax: "",
  price: "",
  mrp: "",
  image: "",
  stock: 1,
  description: "",
  featured: false,
};

export function AdminProductForm({ editingProduct, existingTypes, onCancelEdit }) {
  const createMutation = useCreateProductMutation();
  const updateMutation = useUpdateProductMutation();
  const uploadImageMutation = useUploadProductImageMutation();
  const { lang, t } = useTranslation();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const watchedImage = watch("image");
  const watchedType = watch("type");
  const watchedName = watch("name");
  const watchedMode = watch("priceMode");
  const watchedMin = watch("priceMin");
  const watchedMax = watch("priceMax");
  const watchedPrice = watch("price");

  useEffect(() => {
    if (editingProduct) {
      const mode = isPriceRange(editingProduct)
        ? "range"
        : isPriceTBD(editingProduct)
          ? "tbd"
          : "fixed";
      reset({
        name: editingProduct.name,
        type: editingProduct.type,
        priceMode: mode,
        priceMin: editingProduct.priceMin ?? "",
        priceMax: editingProduct.priceMax ?? "",
        price: mode === "fixed" ? (editingProduct.price ?? "") : "",
        mrp: mode === "fixed" ? (editingProduct.mrp ?? "") : "",
        image: editingProduct.image || "",
        stock: editingProduct.stock,
        description: editingProduct.description,
        featured: editingProduct.featured,
      });
    } else {
      reset(DEFAULT_VALUES);
    }
  }, [editingProduct, reset]);

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadImageMutation.mutate(file, {
      onSuccess: (url) => {
        setValue("image", url, { shouldDirty: true });
      },
    });
    e.target.value = "";
  };

  const pricePreview = formatProductPrice(
    watchedMode === "range"
      ? { priceMin: numOrNull(watchedMin), priceMax: numOrNull(watchedMax) }
      : watchedMode === "fixed"
        ? { price: numOrNull(watchedPrice) }
        : { price: null, priceText: "To be decided" },
    lang
  );

  const onSubmit = (values) => {
    const base = {
      name: values.name,
      type: values.type,
      image: values.image || "",
      stock: values.stock,
      description: values.description || "",
      featured: Boolean(values.featured),
    };

    let pricing;
    if (values.priceMode === "range" && ((values.priceMin ?? 0) > 0 || (values.priceMax ?? 0) > 0)) {
      pricing = {
        price: null,
        mrp: null,
        priceMin: values.priceMin && values.priceMin > 0 ? values.priceMin : null,
        priceMax: values.priceMax && values.priceMax > 0 ? values.priceMax : null,
        priceText: "",
      };
    } else if (values.priceMode === "fixed" && values.price && values.price > 0) {
      pricing = {
        price: values.price,
        mrp: values.mrp && values.mrp >= values.price ? values.mrp : undefined,
        priceMin: null,
        priceMax: null,
        priceText: "",
      };
    } else {
      pricing = {
        price: null,
        mrp: null,
        priceMin: null,
        priceMax: null,
        priceText: "To be decided",
      };
    }

    const payload = { ...base, ...pricing };

    if (editingProduct) {
      updateMutation.mutate(
        { id: editingProduct._id, payload },
        {
          onSuccess: () => {
            onCancelEdit();
            reset(DEFAULT_VALUES);
          },
        }
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => reset(DEFAULT_VALUES),
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid gap-3 rounded-2xl border border-line bg-white p-5 shadow-xs sm:grid-cols-2 lg:grid-cols-3"
    >
      <div className="sm:col-span-2 lg:col-span-3">
        <h3 className="font-display text-lg text-wine">
          {editingProduct
            ? formatTemplate(t.admin.editHeading, { name: editingProduct.name })
            : t.admin.addHeading}
        </h3>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-mute">{t.admin.fieldName}</label>
        <input
          placeholder={t.admin.fieldNamePh}
          {...register("name")}
          className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
        />
        {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-mute">{t.admin.fieldType}</label>
        <input
          list="jewellery-types"
          placeholder={t.admin.fieldTypePh}
          {...register("type")}
          className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
        />
        <datalist id="jewellery-types">
          {existingTypes.map((type) => (
            <option key={type} value={type} />
          ))}
        </datalist>
        {errors.type && <p className="mt-1 text-xs text-rose-600">{errors.type.message}</p>}
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-mute">{t.admin.fieldStock}</label>
        <input
          type="number"
          min="0"
          {...register("stock")}
          className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
        />
      </div>

      {/* Pricing mode selector */}
      <div className="rounded-xl border border-line bg-ivory/60 p-3 sm:col-span-2 lg:col-span-3">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-ink">{t.admin.priceModeLabel}</span>
          <span className="rounded-full bg-white px-3 py-0.5 text-xs font-bold text-wine shadow-xs">
            Preview: {pricePreview}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-line bg-white p-1">
          {[
            { key: "range", label: t.admin.priceModeRange },
            { key: "fixed", label: t.admin.priceModeFixed },
            { key: "tbd", label: t.admin.priceModeTbd },
          ].map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setValue("priceMode", opt.key, { shouldDirty: true })}
              className={`rounded-md px-2 py-1.5 text-xs font-semibold transition sm:text-sm ${
                watchedMode === opt.key
                  ? "bg-wine text-white"
                  : "text-mute hover:text-ink"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {watchedMode === "range" && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-mute">
                {t.admin.fieldPriceMin}
              </label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 1500"
                {...register("priceMin")}
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-gold"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-mute">
                {t.admin.fieldPriceMax}
              </label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 3500"
                {...register("priceMax")}
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-gold"
              />
            </div>
          </div>
        )}

        {watchedMode === "fixed" && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-mute">
                {t.admin.fieldPrice}
              </label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 1999"
                {...register("price")}
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-gold"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-mute">
                {t.admin.fieldMrp}
              </label>
              <input
                type="number"
                min="0"
                placeholder={t.admin.fieldMrpPh}
                {...register("mrp")}
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-gold"
              />
            </div>
          </div>
        )}
      </div>

      <div className="sm:col-span-2 lg:col-span-3">
        <label className="mb-1.5 block text-xs font-medium text-mute">{t.admin.fieldImage}</label>
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-ivory/50 p-3">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-line bg-white">
            <ProductImage
              image={watchedImage}
              type={watchedType}
              alt={watchedName || "Preview"}
              className="h-full w-full object-contain p-1"
            />
          </div>

          <div className="flex min-w-[200px] flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-wine px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-wine-light">
                <ImagePlus className="h-4 w-4" />
                <span>
                  {uploadImageMutation.isPending ? t.admin.uploading : t.admin.uploadBtn}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleFileUpload}
                  disabled={uploadImageMutation.isPending}
                  className="hidden"
                />
              </label>

              {watchedImage && (
                <button
                  type="button"
                  onClick={() => setValue("image", "", { shouldDirty: true })}
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs text-mute hover:text-rose-700"
                >
                  <X className="h-3.5 w-3.5" /> {t.admin.clearImage}
                </button>
              )}
              <span className="text-[11px] text-mute">{t.admin.imageHint}</span>
            </div>

            <input
              placeholder={t.admin.imageUrlPh}
              {...register("image")}
              className="w-full rounded-lg border border-line bg-white px-3 py-1.5 text-xs outline-none focus:border-gold"
            />
          </div>
        </div>
      </div>

      <div className="sm:col-span-2 lg:col-span-3">
        <label className="mb-1 block text-xs font-medium text-mute">{t.admin.fieldDesc}</label>
        <textarea
          rows={2}
          placeholder={t.admin.fieldDescPh}
          {...register("description")}
          className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2 lg:col-span-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink">
          <input type="checkbox" {...register("featured")} className="h-4 w-4 rounded accent-wine" />
          <span>{t.admin.markBestseller}</span>
        </label>

        <div className="flex items-center gap-2">
          {editingProduct && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="rounded-lg border border-line px-4 py-2 text-sm text-mute hover:bg-ivory"
            >
              {t.admin.cancelEdit}
            </button>
          )}
          <button
            type="submit"
            disabled={isPending || uploadImageMutation.isPending}
            className="rounded-lg bg-gold px-5 py-2 text-sm font-semibold text-ink transition hover:bg-gold-light disabled:opacity-60"
          >
            {isPending
              ? t.admin.saving
              : editingProduct
                ? t.admin.saveChanges
                : t.admin.addProductBtn}
          </button>
        </div>
      </div>
    </form>
  );
}

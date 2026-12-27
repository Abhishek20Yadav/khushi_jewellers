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
import { isPriceTBD } from "@/lib/format";
import { formatTemplate, useTranslation } from "@/lib/i18n";

const productFormSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(140),
  type: z.string().trim().min(2, "Category type is required").max(60),
  priceTBD: z.boolean().default(false),
  price: z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? null : Number(v)),
    z.number().min(0, "Price must be 0 or greater").nullable().optional()
  ),
  mrp: z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? undefined : Number(v)),
    z.number().min(0).optional()
  ),
  image: z.string().trim().max(500).optional().default(""),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative").default(50),
  description: z.string().trim().max(1000).default(""),
  featured: z.boolean().default(false),
});

const DEFAULT_VALUES = {
  name: "",
  type: "",
  priceTBD: true,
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
  const { t } = useTranslation();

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
  const watchedPriceTBD = watch("priceTBD");

  useEffect(() => {
    if (editingProduct) {
      const tbd = isPriceTBD(editingProduct);
      reset({
        name: editingProduct.name,
        type: editingProduct.type,
        priceTBD: tbd,
        price: tbd ? "" : editingProduct.price,
        mrp: tbd ? "" : (editingProduct.mrp ?? ""),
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

  const onSubmit = (values) => {
    const isTbd = values.priceTBD || values.price === null || values.price === undefined || values.price <= 0;
    const payload = {
      name: values.name,
      type: values.type,
      image: values.image || "",
      stock: values.stock,
      description: values.description || "",
      featured: Boolean(values.featured),
      price: isTbd ? null : values.price,
      mrp: isTbd ? null : values.mrp && values.mrp >= values.price ? values.mrp : undefined,
      priceText: isTbd ? "To be decided" : "",
    };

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
        <label className="mb-1 block text-xs font-medium text-mute">{t.admin.fieldPrice}</label>
        <input
          type="number"
          min="0"
          disabled={watchedPriceTBD}
          placeholder={watchedPriceTBD ? "To be decided" : "0"}
          {...register("price")}
          className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold disabled:bg-stone-100 disabled:text-mute"
        />
        {errors.price && <p className="mt-1 text-xs text-rose-600">{errors.price.message}</p>}
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-mute">{t.admin.fieldMrp}</label>
        <input
          type="number"
          min="0"
          disabled={watchedPriceTBD}
          placeholder={watchedPriceTBD ? "—" : t.admin.fieldMrpPh}
          {...register("mrp")}
          className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold disabled:bg-stone-100 disabled:text-mute"
        />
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

      <div className="sm:col-span-2 lg:col-span-3">
        <label className="mb-1.5 block text-xs font-medium text-mute">{t.admin.fieldImage}</label>
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-ivory/50 p-3">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-white">
            <ProductImage
              image={watchedImage}
              type={watchedType}
              alt={watchedName || "Preview"}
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
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink">
            <input type="checkbox" {...register("priceTBD")} className="h-4 w-4 rounded accent-wine" />
            <span>{t.admin.priceTbdLabel}</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink">
            <input type="checkbox" {...register("featured")} className="h-4 w-4 rounded accent-wine" />
            <span>{t.admin.markBestseller}</span>
          </label>
        </div>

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

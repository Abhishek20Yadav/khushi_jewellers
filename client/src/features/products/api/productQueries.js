import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiClient, getErrorMessage } from "@/lib/axios";

export const productKeys = {
  all: ["products"],
  list: (filters) => [...productKeys.all, "list", filters],
  detail: (id) => [...productKeys.all, "detail", id],
};

export function useProductsQuery(filters = {}) {
  return useQuery({
    queryKey: productKeys.list(filters),
    queryFn: async () => {
      const params = {};
      if (filters.type) params.type = filters.type;
      if (filters.q) params.q = filters.q;
      if (filters.sort) params.sort = filters.sort;
      if (filters.page) params.page = filters.page;
      if (filters.limit) params.limit = filters.limit;

      const res = await apiClient.get("/products", { params });

      return {
        products: res.data.data.products,
        categories: res.data.data.categories,
        meta: res.data.meta,
      };
    },
    staleTime: 30_000,
  });
}

export function useProductDetailQuery(id) {
  return useQuery({
    queryKey: productKeys.detail(id ?? ""),
    enabled: Boolean(id),
    queryFn: async () => {
      const res = await apiClient.get(`/products/${id}`);
      return res.data.data;
    },
  });
}

export function useCreateProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.post("/products", {
        ...payload,
        category: "Jewellery",
      });
      return res.data.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: productKeys.all });
      toast.success("Product added to catalogue");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

export function useUpdateProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }) => {
      const res = await apiClient.put(`/products/${id}`, payload);
      return res.data.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: productKeys.all });
      toast.success("Product updated successfully");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

export function useDeleteProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      await apiClient.delete(`/products/${id}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: productKeys.all });
      toast.success("Product deleted");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

export function useBulkDeleteProductsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (ids) => {
      const res = await apiClient.post("/products/bulk-delete", { ids });
      return res.data.data;
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: productKeys.all });
      toast.success(`${data.deletedCount} items deleted`);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

export function useUploadProductImageMutation() {
  return useMutation({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append("image", file);
      const res = await apiClient.post("/uploads/product-image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return res.data.data.url;
    },
    onSuccess: () => {
      toast.success("Image uploaded");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

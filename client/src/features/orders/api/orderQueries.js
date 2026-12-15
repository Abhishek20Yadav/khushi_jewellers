import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { productKeys } from "@/features/products/api/productQueries";
import { apiClient, getErrorMessage } from "@/lib/axios";
import { getTranslation } from "@/lib/i18n";
import { useLanguageStore } from "@/stores/useLanguageStore";

export const orderKeys = {
  all: ["orders"],
  mine: () => [...orderKeys.all, "mine"],
  admin: (status) => [...orderKeys.all, "admin", status ?? "ALL"],
};

export function useMyOrdersQuery(enabled = true) {
  return useQuery({
    queryKey: orderKeys.mine(),
    enabled,
    queryFn: async () => {
      const res = await apiClient.get("/orders/mine");
      return res.data.data;
    },
  });
}

export function useAdminOrdersQuery(status) {
  return useQuery({
    queryKey: orderKeys.admin(status),
    queryFn: async () => {
      const res = await apiClient.get("/orders", {
        params: status ? { status } : undefined,
      });
      return res.data.data;
    },
  });
}

export function useCreateOrderMutation(onSuccess) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.post("/orders", payload);
      return res.data.data;
    },
    onSuccess: (order) => {
      const t = getTranslation(useLanguageStore.getState().lang);
      void queryClient.invalidateQueries({ queryKey: orderKeys.all });
      void queryClient.invalidateQueries({ queryKey: productKeys.all });
      toast.success(t.checkout.placedToast);
      onSuccess?.(order);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

export function useUpdateOrderStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await apiClient.patch(`/orders/${id}/status`, { status });
      return res.data.data;
    },
    onSuccess: (order) => {
      void queryClient.invalidateQueries({ queryKey: orderKeys.all });
      void queryClient.invalidateQueries({ queryKey: productKeys.all });
      toast.success(`Order ${order.orderNumber} updated to ${order.status}`);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

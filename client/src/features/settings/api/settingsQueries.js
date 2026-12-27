import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiClient, getErrorMessage } from "@/lib/axios";
import { getTranslation } from "@/lib/i18n";
import { useLanguageStore } from "@/stores/useLanguageStore";

export const settingsKeys = {
  shop: ["settings", "shop"],
};

export function useShopSettingsQuery() {
  return useQuery({
    queryKey: settingsKeys.shop,
    queryFn: async () => {
      const res = await apiClient.get("/settings");
      return res.data.data;
    },
    staleTime: 60_000,
  });
}

export function useUpdateShopSettingsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.put("/settings", payload);
      return res.data.data;
    },
    onSuccess: () => {
      const t = getTranslation(useLanguageStore.getState().lang);
      void queryClient.invalidateQueries({ queryKey: settingsKeys.shop });
      toast.success(t.contact.savedToast);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

export function normalizeIndianPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  return digits;
}

export function buildTelUrl(phone) {
  const full = normalizeIndianPhone(phone);
  return full ? `tel:+${full}` : "";
}

export function buildWhatsAppUrl(phone, message) {
  const full = normalizeIndianPhone(phone);
  if (!full) return "";
  const text = encodeURIComponent(message || "");
  return `https://wa.me/${full}${text ? `?text=${text}` : ""}`;
}

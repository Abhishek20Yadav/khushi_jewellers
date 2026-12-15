import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiClient, getErrorMessage } from "@/lib/axios";
import { getTranslation } from "@/lib/i18n";
import { useLanguageStore } from "@/stores/useLanguageStore";

export const rateKeys = {
  daily: ["rates", "daily"],
};

export function useDailyRateQuery() {
  return useQuery({
    queryKey: rateKeys.daily,
    queryFn: async () => {
      const res = await apiClient.get("/rates/daily");
      return res.data.data;
    },
    staleTime: 30_000,
  });
}

export function useUpdateDailyRateMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.put("/rates/daily", payload);
      return res.data.data;
    },
    onSuccess: () => {
      const t = getTranslation(useLanguageStore.getState().lang);
      void queryClient.invalidateQueries({ queryKey: rateKeys.daily });
      toast.success(t.admin.rateSavedToast);
    },
    onSuccess: () => {
      const t = getTranslation(useLanguageStore.getState().lang);
      toast.info(t.rates.rateUploadReminder);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

export function useUploadRateImageMutation() {
  return useMutation({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append("image", file);
      const res = await apiClient.post("/uploads/rate-image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return res.data.data.url;
    },
    onSuccess: () => {
      const t = getTranslation(useLanguageStore.getState().lang);
      toast.info(t.rates.rateUploadReminder);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

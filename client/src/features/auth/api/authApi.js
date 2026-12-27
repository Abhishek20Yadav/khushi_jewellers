import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiClient, getErrorMessage } from "@/lib/axios";
import { formatTemplate, getTranslation } from "@/lib/i18n";
import { useAuthStore } from "@/stores/useAuthStore";
import { useLanguageStore } from "@/stores/useLanguageStore";

export function useLoginMutation(onSuccess) {
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.post("/auth/login", payload);
      return res.data.data;
    },
    onSuccess: (data) => {
      const t = getTranslation(useLanguageStore.getState().lang);
      setAuth(data.token, data.user);
      toast.success(formatTemplate(t.auth.welcomeBack, { name: data.user.name }));
      onSuccess?.(data);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}

export function useRegisterMutation(onSuccess) {
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.post("/auth/register", payload);
      return res.data.data;
    },
    onSuccess: (data) => {
      const t = getTranslation(useLanguageStore.getState().lang);
      setAuth(data.token, data.user);
      toast.success(formatTemplate(t.auth.welcomeNew, { name: data.user.name }));
      onSuccess?.(data);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}

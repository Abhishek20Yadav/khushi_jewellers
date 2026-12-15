import axios from "axios";
import { useAuthStore } from "@/stores/useAuthStore";

const baseURL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export const apiClient = axios.create({
  baseURL: `${baseURL}/api/v1`,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 20000,
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const hasToken = Boolean(useAuthStore.getState().token);
      if (hasToken) {
        useAuthStore.getState().logout();
      }
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.error?.message ||
      error.message ||
      "Something went wrong. Please try again."
    );
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}

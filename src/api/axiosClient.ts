import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { toast } from "sonner";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

export const axiosClient = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: { "Content-Type": "application/json" },
});

axiosClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem("ssapms_token") || sessionStorage.getItem("ssapms_token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;

axiosClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ message?: string; errors?: Record<string, string> }>) => {
    const status = error.response?.status;

    if (status === 401 && !isRefreshing) {
      isRefreshing = true;
      localStorage.removeItem("ssapms_token");
      sessionStorage.removeItem("ssapms_token");
      window.dispatchEvent(new CustomEvent("ssapms:session-expired"));
      isRefreshing = false;
    } else if (status === 403) {
      toast.error("You don't have permission to perform this action.");
    } else if (status && status >= 500) {
      toast.error("Something went wrong on our end. Please try again.");
    } else if (error.code === "ECONNABORTED") {
      toast.error("Request timed out. Check your connection and retry.");
    } else if (!error.response) {
      toast.error("Network error — unable to reach the server.");
    }

    return Promise.reject(error);
  }
);

export default axiosClient;

import axiosClient from "@/api/axiosClient";
import type { LoginPayload, LoginResponse, OtpPayload, ForgotPasswordPayload, ResetPasswordPayload } from "@/types/auth";

export const authService = {
  login: (payload: LoginPayload) => axiosClient.post<LoginResponse>("/auth/login", payload).then((r) => r.data),
  verifyOtp: (payload: OtpPayload) => axiosClient.post<{ token: string; refreshToken: string }>("/auth/verify-otp", payload).then((r) => r.data),
  forgotPassword: (payload: ForgotPasswordPayload) => axiosClient.post("/auth/forgot-password", payload).then((r) => r.data),
  resetPassword: (payload: ResetPasswordPayload) => axiosClient.post("/auth/reset-password", payload).then((r) => r.data),
  logout: () => axiosClient.post("/auth/logout").then((r) => r.data),
};

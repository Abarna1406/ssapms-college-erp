import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { User } from "@/types/auth";
import { authService } from "@/services/authService";

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  pendingEmail: string | null;
  login: (email: string, password: string, remember: boolean) => Promise<{ requiresOtp: boolean }>;
  verifyOtp: (otp: string) => Promise<void>;
  logout: () => void;
  setSessionExpired: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem("ssapms_user") || sessionStorage.getItem("ssapms_user");
    return raw ? JSON.parse(raw) : null;
  });
  const [isLoading, setIsLoading] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [pendingUser, setPendingUser] = useState<User | null>(null);
  const [remember, setRemember] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => {
      setUser(null);
      toast.warning("Your session has expired. Please sign in again.");
      navigate("/login");
    };
    window.addEventListener("ssapms:session-expired", handler);
    return () => window.removeEventListener("ssapms:session-expired", handler);
  }, [navigate]);

  const login = useCallback(async (email: string, password: string, rememberMe: boolean) => {
    setIsLoading(true);
    setRemember(rememberMe);
    try {
      const res = await authService.login({ email, password, remember: rememberMe });
      if (res.requiresOtp) {
        setPendingEmail(email);
        setPendingUser(res.user);
        return { requiresOtp: true };
      }
      return { requiresOtp: false };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const verifyOtp = useCallback(
    async (otp: string) => {
      if (!pendingEmail || !pendingUser) throw new Error("No pending login session.");
      setIsLoading(true);
      try {
        const res = await authService.verifyOtp({ email: pendingEmail, otp });
        const storage = remember ? localStorage : sessionStorage;
        storage.setItem("ssapms_token", res.token);
        storage.setItem("ssapms_user", JSON.stringify(pendingUser));
        setUser(pendingUser);
        setPendingEmail(null);
        setPendingUser(null);
      } finally {
        setIsLoading(false);
      }
    },
    [pendingEmail, pendingUser, remember]
  );

  const logout = useCallback(() => {
    authService.logout().catch(() => {});
    localStorage.removeItem("ssapms_token");
    localStorage.removeItem("ssapms_user");
    sessionStorage.removeItem("ssapms_token");
    sessionStorage.removeItem("ssapms_user");
    setUser(null);
    navigate("/login");
  }, [navigate]);

  const setSessionExpired = useCallback(() => {
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, isLoading, pendingEmail, login, verifyOtp, logout, setSessionExpired }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

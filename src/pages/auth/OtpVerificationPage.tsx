import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";
import { AuthLayout } from "./AuthLayout";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";

export default function OtpVerificationPage() {
  const [digits, setDigits] = useState(Array(6).fill(""));
  const [seconds, setSeconds] = useState(45);
  const [submitting, setSubmitting] = useState(false);
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const { verifyOtp, pendingEmail } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!pendingEmail) navigate("/login");
  }, [pendingEmail, navigate]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const handleChange = (i: number, val: string) => {
    if (!/^[0-9]?$/.test(val)) return;
    const next = [...digits];
    next[i] = val;
    setDigits(next);
    if (val && i < 5) refs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (text) {
      setDigits(text.padEnd(6, "").split("").slice(0, 6));
      refs.current[Math.min(text.length, 5)]?.focus();
    }
  };

  const code = digits.join("");

  const handleVerify = async () => {
    if (code.length < 6) return toast.error("Enter the complete 6-digit code.");
    setSubmitting(true);
    try {
      await verifyOtp(code);
      toast.success("Identity verified successfully.");
      navigate("/dashboard");
    } catch {
      toast.error("Invalid or expired OTP. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Verify your identity" subtitle={`Enter the 6-digit code sent to ${pendingEmail || "your registered email"}`}>
      <div className="mb-6 flex items-center gap-3 rounded-xl border border-primary-100 bg-primary-50 p-3.5 dark:border-primary-900/40 dark:bg-primary-900/10">
        <ShieldCheck className="h-5 w-5 shrink-0 text-primary-600" />
        <p className="text-xs text-primary-700 dark:text-primary-300">For your security, this extra step confirms it's really you signing in.</p>
      </div>

      <div className="flex justify-between gap-2" onPaste={handlePaste}>
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => (refs.current[i] = el)}
            value={d}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            inputMode="numeric"
            maxLength={1}
            className="h-14 w-12 rounded-xl border border-input bg-background text-center text-xl font-semibold shadow-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30"
          />
        ))}
      </div>

      <Button className="mt-6 w-full" size="lg" loading={submitting} onClick={handleVerify}>
        Verify & continue
      </Button>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        {seconds > 0 ? (
          <>Resend code in <span className="font-medium text-foreground">{seconds}s</span></>
        ) : (
          <button className="font-medium text-primary-600 hover:underline" onClick={() => setSeconds(45)}>
            Resend code
          </button>
        )}
      </p>
    </AuthLayout>
  );
}

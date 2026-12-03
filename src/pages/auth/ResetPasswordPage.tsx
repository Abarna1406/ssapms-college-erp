import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation, useNavigate } from "react-router-dom";
import { Lock, KeyRound, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout } from "./AuthLayout";
import { Input, Label } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { authService } from "@/services/authService";
import { Progress } from "@/components/ui/Progress";

const schema = z
  .object({
    otp: z.string().length(6, "Enter the 6-digit code"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, { message: "Passwords do not match", path: ["confirmPassword"] });
type FormValues = z.infer<typeof schema>;

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s += 25;
  if (/[A-Z]/.test(pw)) s += 25;
  if (/[0-9]/.test(pw)) s += 25;
  if (/[^A-Za-z0-9]/.test(pw)) s += 25;
  return s;
}

export default function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const email = (location.state as { email?: string })?.email || "";

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const pw = watch("newPassword") || "";
  const s = strength(pw);

  const onSubmit = async (values: FormValues) => {
    try {
      await authService.resetPassword({ email, otp: values.otp, newPassword: values.newPassword });
      toast.success("Password reset successful. Please sign in.");
      navigate("/login");
    } catch {
      toast.error("Reset code invalid or expired.");
    }
  };

  return (
    <AuthLayout title="Reset your password" subtitle="Enter the code we sent you and choose a new password.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label htmlFor="otp">Reset code</Label>
          <Input id="otp" placeholder="123456" icon={<KeyRound className="h-4 w-4" />} error={errors.otp?.message} {...register("otp")} />
        </div>
        <div>
          <Label htmlFor="newPassword">New password</Label>
          <Input id="newPassword" type="password" placeholder="••••••••" icon={<Lock className="h-4 w-4" />} error={errors.newPassword?.message} {...register("newPassword")} />
          {pw && (
            <div className="mt-2 flex items-center gap-2">
              <Progress value={s} className="h-1.5" indicatorClassName={s < 50 ? "from-red-500 to-red-500" : s < 100 ? "from-amber-500 to-amber-500" : "from-emerald-500 to-emerald-500"} />
              <span className="text-[11px] text-muted-foreground">{s < 50 ? "Weak" : s < 100 ? "Good" : "Strong"}</span>
            </div>
          )}
        </div>
        <div>
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <Input id="confirmPassword" type="password" placeholder="••••••••" icon={<Lock className="h-4 w-4" />} error={errors.confirmPassword?.message} {...register("confirmPassword")} />
        </div>
        <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
          <CheckCircle2 className="h-4 w-4" /> Reset password
        </Button>
      </form>
    </AuthLayout>
  );
}

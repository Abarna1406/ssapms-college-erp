import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout } from "./AuthLayout";
import { Input, Label } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";

const schema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(4, "Password must be at least 4 characters"),
  remember: z.boolean().default(true),
});
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { remember: true } });

  const fillDemo = (email: string) => {
    setValue("email", email, { shouldValidate: true });
    setValue("password", "demo1234", { shouldValidate: true });
  };

  const onSubmit = async (values: FormValues) => {
    try {
      const res = await login(values.email, values.password, values.remember);
      if (res.requiresOtp) {
        navigate("/verify-otp");
      } else {
        navigate("/dashboard");
      }
    } catch {
      toast.error("Invalid email or password. Please try again.");
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to access your institution dashboard.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label htmlFor="email">Email address</Label>
          <Input id="email" type="email" placeholder="you@college.edu" icon={<Mail className="h-4 w-4" />} error={errors.email?.message} {...register("email")} />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/forgot-password" className="mb-1.5 text-xs font-medium text-primary-600 hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              icon={<Lock className="h-4 w-4" />}
              error={errors.password?.message}
              {...register("password")}
            />
            <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" className="h-4 w-4 rounded border-input text-primary-600 focus:ring-primary-500" {...register("remember")} defaultChecked />
          Remember me for 30 days
        </label>
        <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
          Sign in <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <div className="mt-6 rounded-xl border border-dashed border-border bg-muted/40 p-3.5 text-xs text-muted-foreground">
        <p className="font-medium text-foreground">Quick Demo Login (OTP: <code className="rounded bg-muted px-1 py-0.5">123456</code>)</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[
            { label: "Faculty / Teacher", email: "faculty@college.edu" },
            { label: "Student (21CS041)", email: "student@college.edu" },
            { label: "HOD", email: "hod@college.edu" },
            { label: "Admin", email: "admin@college.edu" },
          ].map((preset) => (
            <button
              key={preset.email}
              type="button"
              onClick={() => fillDemo(preset.email)}
              className="rounded-md border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-950/40"
            >
              {preset.label}
            </button>
          ))}
        </div>
        <p className="mt-2">Or enter any email with <code className="rounded bg-muted px-1 py-0.5">faculty</code>, <code className="rounded bg-muted px-1 py-0.5">student</code>, <code className="rounded bg-muted px-1 py-0.5">hod</code>, or <code className="rounded bg-muted px-1 py-0.5">admin</code> · password: 4+ chars.</p>
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Having trouble signing in? <a href="#" className="font-medium text-primary-600 hover:underline">Contact IT support</a>
      </p>
    </AuthLayout>
  );
}

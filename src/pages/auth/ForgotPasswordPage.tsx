import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ArrowLeft, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout } from "./AuthLayout";
import { Input, Label } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { authService } from "@/services/authService";

const schema = z.object({ email: z.string().min(1, "Email is required").email("Enter a valid email address") });
type FormValues = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    try {
      await authService.forgotPassword(values);
      setSent(true);
    } catch {
      toast.error("We couldn't find an account with that email.");
    }
  };

  if (sent) {
    return (
      <AuthLayout title="Check your email" subtitle="">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
            <MailCheck className="h-7 w-7" />
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            We've sent a password reset code to <span className="font-medium text-foreground">{getValues("email")}</span>
          </p>
          <Button className="mt-6 w-full" onClick={() => navigate("/reset-password", { state: { email: getValues("email") } })}>
            Enter reset code
          </Button>
          <Link to="/login" className="mt-4 flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Forgot password?" subtitle="Enter your registered email and we'll send you a reset code.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label htmlFor="email">Email address</Label>
          <Input id="email" type="email" placeholder="you@college.edu" icon={<Mail className="h-4 w-4" />} error={errors.email?.message} {...register("email")} />
        </div>
        <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
          Send reset code
        </Button>
      </form>
      <Link to="/login" className="mt-6 flex items-center justify-center gap-1.5 text-sm font-medium text-primary-600 hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
      </Link>
    </AuthLayout>
  );
}

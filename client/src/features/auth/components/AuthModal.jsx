import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { Modal } from "@/components/ui/Modal";
import { useLoginMutation, useRegisterMutation } from "@/features/auth/api/authApi";
import { useTranslation } from "@/lib/i18n";
import { useUiStore } from "@/stores/useUiStore";

const loginFormSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const registerFormSchema = loginFormSchema.extend({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
});

export function AuthModal() {
  const isOpen = useUiStore((s) => s.isAuthModalOpen);
  const setOpen = useUiStore((s) => s.setAuthModalOpen);
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const { t } = useTranslation();

  const close = () => {
    setShowPassword(false);
    setOpen(false);
  };
  const handleLoginSuccess = (data) => {
    close();
    if (data?.user?.isAdmin) {
      navigate("/admin");
    }
  };
  const loginMutation = useLoginMutation(handleLoginSuccess);
  const registerMutation = useRegisterMutation(close);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(mode === "login" ? loginFormSchema : registerFormSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const isPending = loginMutation.isPending || registerMutation.isPending;

  const onSubmit = (values) => {
    if (mode === "login") {
      loginMutation.mutate({ email: values.email, password: values.password });
    } else {
      registerMutation.mutate({
        name: values.name ?? "",
        email: values.email,
        password: values.password,
      });
    }
  };

  const toggleMode = () => {
    setMode((prev) => (prev === "login" ? "register" : "login"));
    setShowPassword(false);
    reset();
  };

  return (
    <Modal
      open={isOpen}
      onClose={close}
      title={mode === "login" ? t.auth.loginTitle : t.auth.registerTitle}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {mode === "register" && (
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">{t.auth.fullName}</label>
            <input
              type="text"
              autoComplete="name"
              placeholder={t.auth.namePlaceholder}
              {...register("name")}
              className="w-full rounded-lg border border-line px-3.5 py-2.5 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
            />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">{t.auth.email}</label>
          <input
            type="email"
            autoComplete="email"
            placeholder={t.auth.emailPlaceholder}
            {...register("email")}
            className="w-full rounded-lg border border-line px-3.5 py-2.5 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
          />
          {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">{t.auth.password}</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              placeholder={t.auth.passwordPlaceholder}
              {...register("password")}
              className="w-full rounded-lg border border-line py-2.5 pr-11 pl-3.5 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
              title={showPassword ? t.auth.hidePassword : t.auth.showPassword}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1.5 text-mute transition hover:bg-ivory hover:text-wine"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-gold px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-gold-light disabled:opacity-60"
        >
          {isPending
            ? t.auth.pleaseWait
            : mode === "login"
              ? t.auth.loginBtn
              : t.auth.registerBtn}
        </button>

        <div className="pt-1 text-center text-sm text-mute">
          {mode === "login" ? t.auth.newHere : t.auth.haveAccount}{" "}
          <button
            type="button"
            onClick={toggleMode}
            className="font-semibold text-wine underline underline-offset-2 hover:text-wine-light"
          >
            {mode === "login" ? t.auth.createAccount : t.auth.loginLink}
          </button>
        </div>
      </form>
    </Modal>
  );
}

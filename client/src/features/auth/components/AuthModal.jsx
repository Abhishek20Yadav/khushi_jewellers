import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { Modal } from "@/components/ui/Modal";
import { useLoginMutation, useRegisterMutation } from "@/features/auth/api/authApi";
import { useTranslation } from "@/lib/i18n";
import { useUiStore } from "@/stores/useUiStore";

export function AuthModal() {
  const navigate = useNavigate();
  const isOpen = useUiStore((s) => s.isAuthModalOpen);
  const setOpen = useUiStore((s) => s.setAuthModalOpen);
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const { t } = useTranslation();

  const schema = useMemo(() => {
    const base = z.object({
      email: z.string().trim().email(t.auth.errEmail),
      password: z.string().min(6, t.auth.errPassword),
    });
    return mode === "login"
      ? base
      : base.extend({
          name: z.string().trim().min(2, t.auth.errName).max(80),
        });
  }, [mode, t.auth.errEmail, t.auth.errName, t.auth.errPassword]);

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
    resolver: zodResolver(schema),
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

  const switchMode = (nextMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setShowPassword(false);
    reset();
  };

  return (
    <Modal
      open={isOpen}
      onClose={close}
      title={mode === "login" ? t.auth.loginTitle : t.auth.registerTitle}
    >
      <div className="space-y-4">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3.5">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo-gold.png"
              alt={t.brand.fullTitle}
              className="h-10 w-10 shrink-0 rounded-full border border-gold/50 bg-white object-cover p-0.5"
            />
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-sm font-bold text-emerald-900">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" />
                <span className="truncate">{t.auth.trustHeading}</span>
              </p>
              <p className="text-xs text-emerald-800/90">{t.auth.trustSub}</p>
            </div>
          </div>

          <ul className="mt-2.5 space-y-1 text-xs text-emerald-900">
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
              <span>{t.auth.trustNoOtp}</span>
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
              <span>{t.auth.trustNoPhone}</span>
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
              <span>{t.auth.trustCod}</span>
            </li>
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-line bg-ivory p-1">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`rounded-lg py-2 text-xs font-semibold transition sm:text-sm ${
              mode === "login"
                ? "bg-wine text-white shadow-xs"
                : "text-mute hover:text-ink"
            }`}
          >
            {t.auth.tabLogin}
          </button>
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={`rounded-lg py-2 text-xs font-semibold transition sm:text-sm ${
              mode === "register"
                ? "bg-wine text-white shadow-xs"
                : "text-mute hover:text-ink"
            }`}
          >
            {t.auth.tabRegister}
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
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
            className="w-full rounded-xl bg-gold px-4 py-3 text-sm font-bold text-ink transition hover:bg-gold-light disabled:opacity-60"
          >
            {isPending
              ? t.auth.pleaseWait
              : mode === "login"
                ? t.auth.loginBtn
                : t.auth.registerBtn}
          </button>
        </form>

        <div className="space-y-1.5 pt-1 text-center">
          <p className="text-xs text-mute">{t.auth.browseNote}</p>
          <button
            type="button"
            onClick={close}
            className="text-xs font-semibold text-wine underline underline-offset-2 hover:text-wine-light"
          >
            {t.auth.closeBrowse}
          </button>
        </div>
      </div>
    </Modal>
  );
}

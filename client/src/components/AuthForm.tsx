"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, LockKeyhole, Mail, ShieldCheck, Sparkles, Trophy, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth";
import { useAuth } from "./AuthProvider";

type AuthMode = "login" | "register" | "forgot-password" | "reset-password";

interface AuthFormProps {
  mode: AuthMode;
  isAuthenticated: boolean;
  onAuthenticated: () => void;
}

export default function AuthForm({ mode, isAuthenticated, onAuthenticated }: AuthFormProps) {
  const router = useRouter();
  const { login, register, isLoading } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLogin = mode === "login";
  const isRegister = mode === "register";
  const isForgotPassword = mode === "forgot-password";
  const isResetPassword = mode === "reset-password";
  const title = isLogin
    ? "Welcome back"
    : isRegister
      ? "Join the match"
      : isForgotPassword
        ? "Reset your password"
        : "Choose a new password";
  const description = isLogin
    ? "Sign in to follow every ball and join the conversation."
    : isRegister
      ? "Create your account and get closer to the game."
      : isForgotPassword
        ? "Enter your email and we’ll send you a secure reset link."
        : "Use at least 8 characters, including a letter and a number.";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    setError("");
    setSuccess("");

    if (isRegister && password !== confirmPassword) {
      setError("Your passwords don’t match. Please try again.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isLogin) {
        await login(email, password);
        onAuthenticated();
      } else if (isRegister) {
        await register({ name, email, password });
        onAuthenticated();
      } else if (isForgotPassword) {
        const result = await authClient.requestPasswordReset(email);
        setSuccess(result.message);
      } else {
        const token = new URLSearchParams(window.location.search).get("token");
        if (!token) {
          setError("This reset link is incomplete. Request a new password reset email.");
          return;
        }
        const result = await authClient.resetPassword(token, password);
        setSuccess(result.message);
        setPassword("");
        setConfirmPassword("");
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClassName = "w-full rounded-xl border border-slate-200 bg-white/90 py-3 pl-11 pr-4 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10";
  const disabled = isSubmitting || isLoading;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f4f8f5] px-4 py-10 sm:px-6">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-emerald-200/50 blur-3xl" />
        <div className="absolute -bottom-40 -right-20 h-[30rem] w-[30rem] rounded-full bg-lime-100/70 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(#0f5132_0.7px,transparent_0.7px)] bg-[size:24px_24px] opacity-[0.07]" />
      </div>

      <section className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_32px_100px_-40px_rgba(15,81,50,0.35)] lg:min-h-[610px] lg:grid-cols-[0.95fr_1.05fr]">
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#073c2b] via-[#0d6845] to-[#15915b] p-10 text-white lg:flex xl:p-14">
          <div aria-hidden="true" className="absolute -right-24 -top-20 h-80 w-80 rounded-full border border-white/10" />
          <div aria-hidden="true" className="absolute -right-10 -top-6 h-52 w-52 rounded-full border border-white/10" />
          <div aria-hidden="true" className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-emerald-300/10 blur-2xl" />

          <div className="relative flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
              <Trophy className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight">Krikbuzz <span className="text-emerald-200">Live</span></span>
          </div>

          <div className="relative max-w-sm">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-emerald-100 ring-1 ring-white/15">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime-300" />
              THE GAME, IN REAL TIME
            </span>
            <h2 className="text-4xl font-semibold leading-[1.12] tracking-tight xl:text-5xl">
              Every ball has a story.
            </h2>
            <p className="mt-5 text-base leading-7 text-emerald-50/80">
              Live scores, sharp commentary and a community that feels like the stands.
            </p>
            <div className="mt-9 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.08] p-4 backdrop-blur">
              <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-200" />
              <p className="text-sm leading-5 text-white/85">Your account is protected with secure, encrypted sign-in.</p>
            </div>
          </div>

          <p className="relative text-xs text-emerald-100/65">Made for the love of cricket.</p>
        </div>

        <div className="flex items-center px-6 py-10 sm:px-12 lg:px-14">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-lg shadow-emerald-900/15">
                <Trophy className="h-5 w-5" />
              </span>
              <span className="text-lg font-bold tracking-tight text-slate-900">Krikbuzz <span className="text-emerald-700">Live</span></span>
            </div>

            <div className="mb-8">
              {(isForgotPassword || isResetPassword) && (
                <button
                  type="button"
                  onClick={() => router.push("/auth/login")}
                  className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-800"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to sign in
                </button>
              )}
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100">
                <Sparkles className="h-5 w-5" />
              </div>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-950">{title}</h1>
              <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
            </div>

            {error && (
              <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-5 text-rose-800">
                {error}
              </div>
            )}
            {success && (
              <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-5 text-emerald-900">
                {success}
              </div>
            )}

            {!success || isLogin || isRegister ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                {isRegister && (
                  <div>
                    <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700">Full name</label>
                    <div className="relative">
                      <UserRound aria-hidden="true" className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                      <input id="name" name="name" type="text" autoComplete="name" required minLength={2} maxLength={255} value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" className={inputClassName} disabled={disabled} />
                    </div>
                  </div>
                )}

                {(isLogin || isRegister || isForgotPassword) && (
                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">Email address</label>
                    <div className="relative">
                      <Mail aria-hidden="true" className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                      <input id="email" name="email" type="email" autoComplete="email" required maxLength={255} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className={inputClassName} disabled={disabled} />
                    </div>
                  </div>
                )}

                {!isForgotPassword && (
                  <div>
                    <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">{isResetPassword ? "New password" : "Password"}</label>
                    <div className="relative">
                      <LockKeyhole aria-hidden="true" className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                      <input id="password" name="password" type="password" autoComplete={isLogin ? "current-password" : "new-password"} required minLength={isLogin ? 1 : 8} maxLength={72} pattern={isLogin ? undefined : "(?=.*[A-Za-z])(?=.*[0-9]).*"} title="Use at least one letter and one number" value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isLogin ? "Enter your password" : "At least 8 characters"} className={inputClassName} disabled={disabled} />
                    </div>
                  </div>
                )}

                {(isRegister || isResetPassword) && (
                  <div>
                    <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-slate-700">Confirm password</label>
                    <div className="relative">
                      <LockKeyhole aria-hidden="true" className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                      <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter your password again" className={inputClassName} disabled={disabled} />
                    </div>
                  </div>
                )}

                {isLogin && (
                  <div className="flex justify-end">
                    <button type="button" onClick={() => router.push("/auth/forgot-password")} className="text-sm font-semibold text-emerald-800 transition hover:text-emerald-950 hover:underline">
                      Forgot password?
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={disabled}
                  className="group mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:-translate-y-0.5 hover:bg-emerald-900 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-700/20 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {disabled ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Please wait…
                    </>
                  ) : isLogin ? (
                    <>Sign in <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></>
                  ) : isRegister ? (
                    <>Create account <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></>
                  ) : isForgotPassword ? (
                    "Send reset link"
                  ) : (
                    "Update password"
                  )}
                </button>
              </form>
            ) : null}

            {isLogin && (
              <p className="mt-7 text-center text-sm text-slate-500">
                New to Krikbuzz?{" "}
                <button type="button" onClick={() => router.push("/auth/register")} className="font-semibold text-emerald-800 transition hover:text-emerald-950 hover:underline">
                  Create an account
                </button>
              </p>
            )}
            {isRegister && (
              <p className="mt-7 text-center text-sm text-slate-500">
                Already have an account?{" "}
                <button type="button" onClick={() => router.push("/auth/login")} className="font-semibold text-emerald-800 transition hover:text-emerald-950 hover:underline">
                  Sign in
                </button>
              </p>
            )}
            {isForgotPassword && success && (
              <p className="mt-5 text-center text-sm text-slate-500">
                <button type="button" onClick={() => router.push("/auth/login")} className="font-semibold text-emerald-800 hover:underline">
                  Return to sign in
                </button>
              </p>
            )}
            {isResetPassword && success && (
              <p className="mt-5 text-center text-sm text-slate-500">
                <button type="button" onClick={() => router.push("/auth/login")} className="font-semibold text-emerald-800 hover:underline">
                  Continue to sign in
                </button>
              </p>
            )}

            {isAuthenticated && (isLogin || isRegister) && (
              <p className="mt-4 text-center text-xs text-slate-400">You’re already signed in.</p>
            )}
            <p className="mt-8 text-center text-xs text-slate-400">
              By continuing, you agree to enjoy the game responsibly.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

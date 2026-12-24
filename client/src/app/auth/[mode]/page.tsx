"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import AuthForm from "@/components/AuthForm";

export default function AuthPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading } = useAuth();
  const modeName = (pathname ?? "").split("/").filter(Boolean).at(-1);
  const mode = modeName === "register"
    ? "register"
    : modeName === "forgot-password"
      ? "forgot-password"
      : modeName === "reset-password"
        ? "reset-password"
        : "login";

  useEffect(() => {
    if (!isLoading && isAuthenticated && (mode === "login" || mode === "register")) {
      router.replace("/");
    }
  }, [isAuthenticated, isLoading, mode, router]);

  if (isLoading || (isAuthenticated && (mode === "login" || mode === "register"))) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f8f5]">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-700/20 border-t-emerald-700" aria-label="Checking your session" />
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-cricket-light">
      <AuthForm
        mode={mode}
        isAuthenticated={isAuthenticated}
        onAuthenticated={() => router.replace("/")}
      />
    </div>
  );
}

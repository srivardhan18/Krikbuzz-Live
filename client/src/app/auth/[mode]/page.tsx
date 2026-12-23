"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import AuthForm from "@/components/AuthForm";

export default function AuthPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");

  useEffect(() => {
    const params = (pathname ?? "").split("/").filter(Boolean);
    setMode(params.includes("register") ? "register" : "login");
  }, [pathname]);

  useEffect(() => {
    if (isAuthenticated) {
      router.push("/");
    }
  }, [isAuthenticated, router]);

  if (isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-cricket-light">
      <AuthForm mode={mode} />
    </div>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginScreen } from "@/components/auth/login-screen";

export const metadata: Metadata = {
  title: "Sign in — SPORTIVAD Admin",
  description: "Sign in to the Sportivad enterprise admin operations dashboard",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center font-body text-body-sm text-muted-text">
          Loading sign in…
        </div>
      }
    >
      <LoginScreen />
    </Suspense>
  );
}
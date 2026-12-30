import type { Metadata } from "next";
import { LoginScreen } from "@/components/auth/login-screen";

export const metadata: Metadata = {
  title: "Sign in — SPORTIVAD Admin",
  description: "Sign in to the Sportivad enterprise admin operations dashboard",
};

export default function LoginPage() {
  return <LoginScreen />;
}
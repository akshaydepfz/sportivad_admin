"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useState } from "react";

export function SignOutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function signOut() {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/login");
      router.refresh();
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={loading}
      aria-label="Sign out"
      className="inline-flex items-center gap-gutter-xs p-2 rounded-sm text-muted-text hover:text-on-surface hover:bg-surface-subtle disabled:opacity-50"
    >
      <LogOut className="w-4 h-4" aria-hidden />
      <span className="hidden lg:inline font-label text-label-md">{loading ? "…" : "Sign out"}</span>
    </button>
  );
}
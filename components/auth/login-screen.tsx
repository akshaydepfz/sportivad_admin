"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { SportivadLogoMark } from "@/components/admin/sportivad-logo";
import { Button } from "@/components/ui/button";

const fieldInputClass =
  "w-full rounded-sm border border-border bg-background pl-10 pr-3 py-2.5 text-body-sm text-on-surface placeholder:text-muted-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";

const brandHighlights = [
  { label: "Bookings tracked", value: "12.8K+" },
  { label: "Partner venues", value: "486" },
  { label: "Platform uptime", value: "99.9%" },
];

export function LoginScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(
          data?.error ??
            (res.status === 503
              ? "Sign-in is not configured on this server. Contact your administrator."
              : "Sign in failed. Check your credentials and try again.")
        );
        return;
      }
      const destination =
        nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/";
      router.replace(destination);
      router.refresh();
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row">
      <section
        aria-label="Sportivad Admin"
        className="relative overflow-hidden bg-primary text-on-primary lg:w-[min(44%,520px)] lg:shrink-0 px-page-margin py-section lg:py-12 flex flex-col justify-between gap-section"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #b8f36b 0%, transparent 45%), radial-gradient(circle at 80% 0%, #245b43 0%, transparent 40%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 top-1/3 h-64 w-64 rounded-full border border-on-primary/10"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-8 bottom-24 h-40 w-40 rounded-full bg-accent-lime/10 blur-2xl"
        />

        <BrandLockup variant="onDark" className="relative" />
        <div className="relative space-y-gutter-lg max-w-md">
          <p className="font-label text-label-sm uppercase tracking-wide text-on-primary/70">
            Enterprise operations
          </p>
          <h1 className="font-display text-display-md tracking-tight text-on-primary">
            Your dashboard for venues, bookings, and partners.
          </h1>
          <p className="font-body text-body-md text-on-primary/80">
            Sign in to manage listings, review payouts, and keep Sportivad running smoothly
            across the platform.
          </p>
        </div>

        <ul className="relative grid grid-cols-3 gap-gutter-md max-w-md">
          {brandHighlights.map((item) => (
            <li
              key={item.label}
              className="rounded-lg border border-on-primary/15 bg-on-primary/5 px-gutter-md py-gutter-lg backdrop-blur-sm"
            >
              <p className="font-display text-headline-md text-accent-lime tabular-nums">
                {item.value}
              </p>
              <p className="mt-1 font-label text-label-sm text-on-primary/70">{item.label}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-1 items-center justify-center px-page-margin py-section">
        <div className="w-full max-w-[420px] space-y-section">
          <div className="lg:hidden">
            <BrandLockup variant="onLight" />
          </div>

          <header className="space-y-gutter-xs">
            <p className="font-body text-body-sm text-muted-text">Secure admin access</p>
            <h2 className="font-display text-display-md text-on-surface tracking-tight">
              Sign in to your account
            </h2>
            <p className="font-body text-body-sm text-muted-text">
              Use your Sportivad admin credentials. Contact platform IT if you need access.
            </p>
          </header>

          <form
            onSubmit={handleSubmit}
            className="bg-surface border border-border rounded-lg p-gutter-xl shadow-[0_1px_2px_rgba(23,35,29,0.04)] space-y-gutter-lg"
          >
            {error ? (
              <p
                role="alert"
                className="rounded-md border border-danger-bg bg-danger-bg px-gutter-md py-gutter-sm font-body text-body-sm text-on-danger-bg"
              >
                {error}
              </p>
            ) : null}
            <div className="space-y-gutter-md">
              <div className="space-y-gutter-xs">
                <label htmlFor="email" className="font-label text-label-md text-on-surface">
                  Work email
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-muted-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden
                  />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@sportivad.com"
                    className={fieldInputClass}
                  />
                </div>
              </div>

              <div className="space-y-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <label htmlFor="password" className="font-label text-label-md text-on-surface">
                    Password
                  </label>
                  <button
                    type="button"
                    className="font-label text-label-md text-primary hover:text-secondary hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-muted-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden
                  />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className={`${fieldInputClass} pr-10`}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-sm text-muted-text hover:text-on-surface hover:bg-surface-subtle"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <label className="flex items-center gap-gutter-sm cursor-pointer select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded-xs border-border text-primary focus:ring-primary focus:ring-offset-0"
              />
              <span className="font-label text-label-md text-muted-text">
                Keep me signed in on this device
              </span>
            </label>

            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting}
              className="w-full py-2.5"
            >
              {isSubmitting ? "Signing in…" : "Sign in"}
            </Button>

            <p className="flex items-start gap-gutter-sm rounded-md bg-primary-tint px-gutter-md py-gutter-sm font-body text-body-sm text-on-primary-tint">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-primary" aria-hidden />
              <span>
                Protected by organization SSO policies. Unauthorized access attempts are logged.
              </span>
            </p>
          </form>

          <p className="text-center font-body text-body-sm text-muted-text">
            Need help?{" "}
            <Link href="/support" className="font-label text-label-md text-primary hover:underline">
              Contact support
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}

function BrandLockup({
  variant,
  className = "",
}: {
  variant: "onDark" | "onLight";
  className?: string;
}) {
  const onDark = variant === "onDark";

  return (
    <Link
      href="/"
      className={`inline-flex focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm ${className}`}
    >
      <span className="flex items-center gap-gutter-sm">
        <span
          className={
            onDark
              ? "w-9 h-9 rounded-sm bg-on-primary/10 border border-on-primary/15 flex items-center justify-center shrink-0"
              : "w-9 h-9 rounded-sm bg-primary flex items-center justify-center shrink-0"
          }
        >
          <SportivadLogoMark className="w-[18px] h-[18px]" />
        </span>
        <span className="flex items-center gap-gutter-xs">
          <span
            className={`font-title text-title-sm tracking-tight font-semibold ${
              onDark ? "text-on-primary" : "text-primary"
            }`}
          >
            SPORTIVAD
          </span>
          <span
            className={
              onDark
                ? "font-label text-label-sm px-gutter-xs py-0.5 rounded-xs bg-accent-lime/15 text-accent-lime"
                : "font-label text-label-sm px-gutter-xs py-0.5 rounded-xs bg-primary-tint text-on-primary-tint"
            }
          >
            ADMIN
          </span>
        </span>
      </span>
    </Link>
  );
}
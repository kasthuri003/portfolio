import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { btnPrimary } from "@/components/site/ui";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

const title = "Admin sign in — Kasthuri Pirabakaran";
const description = "Sign in to manage the portfolio's content.";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

type Mode = "signin" | "signup" | "forgot";

const copy: Record<Mode, { heading: string; lead: string; submit: string }> = {
  signin: {
    heading: "Sign in",
    lead: "Sign in to manage the portfolio.",
    submit: "Sign in",
  },
  signup: {
    heading: "Create your password",
    lead: "First time here? Use the portfolio owner's email address and choose a password.",
    submit: "Create account",
  },
  forgot: {
    heading: "Reset your password",
    lead: "Enter your email address and we'll send you a link to choose a new password.",
    submit: "Send reset link",
  },
};

function AuthPage() {
  const navigate = Route.useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Already signed in (or just arrived from the confirmation email): go straight to the admin page.
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError("");
    setNotice("");
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    setError("");
    setNotice("");
    const address = email.trim();
    if (mode !== "forgot" && password.length < 8) {
      setError("Your password needs at least 8 characters.");
      return;
    }
    setPending(true);
    try {
      if (mode === "signin") {
        const { error: failure } = await supabase.auth.signInWithPassword({
          email: address,
          password,
        });
        if (failure) {
          setError(
            failure.code === "email_not_confirmed"
              ? "Please confirm your email address first, using the link we sent you."
              : "That email and password don't match. Please try again.",
          );
          return;
        }
        await navigate({ to: "/admin", replace: true });
      } else if (mode === "signup") {
        const { data, error: failure } = await supabase.auth.signUp({
          email: address,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (failure) {
          setError(failure.message);
          return;
        }
        if (data.session) await navigate({ to: "/admin", replace: true });
        else setNotice("Check your email and open the confirmation link to finish.");
      } else {
        const { error: failure } = await supabase.auth.resetPasswordForEmail(address, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (failure) {
          setError("We couldn't send the link. Please try again in a moment.");
          return;
        }
        setNotice("If that address has an account, a reset link is on its way.");
      }
    } finally {
      setPending(false);
    }
  };

  const text = copy[mode];
  const linkClass = "font-semibold text-brand hover:underline";

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 shadow-soft sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand">
          Portfolio admin
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{text.heading}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{text.lead}</p>

        <form onSubmit={(event) => void onSubmit(event)} className="mt-8 space-y-5" noValidate>
          <div>
            <Label htmlFor="auth-email" className="mb-2 block">
              Email
            </Label>
            <Input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-12 rounded-xl px-4 text-base md:text-sm"
            />
          </div>
          {mode !== "forgot" ? (
            <div>
              <Label htmlFor="auth-password" className="mb-2 block">
                Password
              </Label>
              <Input
                id="auth-password"
                type="password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-12 rounded-xl px-4 text-base md:text-sm"
              />
            </div>
          ) : null}
          {error ? (
            <p role="alert" className="text-sm font-medium text-destructive">
              {error}
            </p>
          ) : null}
          {notice ? (
            <p
              role="status"
              className="rounded-xl bg-brand-soft px-4 py-3 text-sm font-medium text-brand"
            >
              {notice}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={pending}
            className={`${btnPrimary} w-full disabled:opacity-60`}
          >
            {pending ? "Please wait…" : text.submit}
          </button>
        </form>

        <div className="mt-6 space-y-2 text-sm text-muted-foreground">
          {mode === "signin" ? (
            <>
              <p>
                <button type="button" className={linkClass} onClick={() => switchMode("forgot")}>
                  Forgot your password?
                </button>
              </p>
              <p>
                First time here?{" "}
                <button type="button" className={linkClass} onClick={() => switchMode("signup")}>
                  Create your password
                </button>
              </p>
            </>
          ) : (
            <p>
              <button type="button" className={linkClass} onClick={() => switchMode("signin")}>
                Back to sign in
              </button>
            </p>
          )}
          <p>
            <Link to="/" search={{}} className="hover:text-foreground hover:underline">
              Back to the portfolio
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

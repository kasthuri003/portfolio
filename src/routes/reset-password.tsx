import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { btnPrimary } from "@/components/site/ui";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

const title = "Choose a new password — Kasthuri Pirabakaran";
const description = "Set a new password for the portfolio admin.";

export const Route = createFileRoute("/reset-password")({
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
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = Route.useNavigate();
  // "checking" until we know whether the emailed link signed the visitor in.
  const [state, setState] = useState<"checking" | "ready" | "invalid">("checking");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void supabase.auth
      .getSession()
      .then(({ data }) => setState(data.session ? "ready" : "invalid"));
  }, []);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    if (password.length < 8) {
      setError("Your password needs at least 8 characters.");
      return;
    }
    setPending(true);
    setError("");
    const { error: failure } = await supabase.auth.updateUser({ password });
    setPending(false);
    if (failure) {
      setError(failure.message);
      return;
    }
    await navigate({ to: "/admin", replace: true });
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 shadow-soft sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand">
          Portfolio admin
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Choose a new password</h1>
        {state === "invalid" ? (
          <>
            <p className="mt-3 text-sm text-muted-foreground">
              This reset link has expired or was already used. Request a new one from the sign-in
              page.
            </p>
            <Link to="/auth" className={`${btnPrimary} mt-8 w-full`}>
              Go to sign in
            </Link>
          </>
        ) : (
          <form onSubmit={(event) => void onSubmit(event)} className="mt-8 space-y-5" noValidate>
            <div>
              <Label htmlFor="new-password" className="mb-2 block">
                New password
              </Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-12 rounded-xl px-4 text-base md:text-sm"
              />
            </div>
            {error ? (
              <p role="alert" className="text-sm font-medium text-destructive">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={pending || state !== "ready"}
              className={`${btnPrimary} w-full disabled:opacity-60`}
            >
              {pending ? "Please wait…" : "Save new password"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

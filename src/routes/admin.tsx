import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, ShieldAlert } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { AdminPanel } from "@/components/admin/AdminPanel";
import { adminBtnPrimary, adminBtnSecondary } from "@/components/admin/fields";
import { supabase } from "@/integrations/supabase/client";
import { getSiteContent } from "@/lib/content.functions";

const title = "Portfolio admin — Kasthuri Pirabakaran";
const description = "Manage the portfolio's content, projects and work.";

export const Route = createFileRoute("/admin")({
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
  component: AdminPage,
});

type SessionState =
  | { status: "checking" }
  | { status: "signed-out" }
  | { status: "ready"; userId: string; email: string };

function FullScreenMessage({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-5 py-12">
      <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-3xl border border-border bg-card p-8 text-center shadow-soft sm:p-10">
        {children}
      </div>
    </main>
  );
}

function AdminPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [session, setSession] = useState<SessionState>({ status: "checking" });

  useEffect(() => {
    let cancelled = false;
    void supabase.auth.getSession().then(({ data }) => {
      if (cancelled) return;
      if (!data.session) {
        setSession({ status: "signed-out" });
        void navigate({ to: "/auth", replace: true });
        return;
      }
      setSession({
        status: "ready",
        userId: data.session.user.id,
        email: data.session.user.email ?? "",
      });
    });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const ready = session.status === "ready";
  const userId = ready ? session.userId : "";

  const roleQuery = useQuery({
    queryKey: ["admin-role", userId],
    enabled: ready,
    retry: false,
    queryFn: async (): Promise<boolean> => {
      const { data, error } = await supabase.rpc("has_role", {
        _user_id: userId,
        _role: "admin",
      });
      if (error) throw new Error(error.message);
      return data === true;
    },
  });

  const isAdmin = roleQuery.data === true;
  const loadContent = useServerFn(getSiteContent);
  const contentQuery = useQuery({
    queryKey: ["admin-site-content"],
    enabled: ready && isAdmin,
    queryFn: () => loadContent(),
  });

  const signOut = async () => {
    await supabase.auth.signOut();
    queryClient.clear();
    await navigate({ to: "/auth", replace: true });
  };

  if (!ready) {
    return (
      <FullScreenMessage>
        <Loader2 className="size-6 animate-spin text-brand" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">Checking your session…</p>
      </FullScreenMessage>
    );
  }

  if (roleQuery.isPending) {
    return (
      <FullScreenMessage>
        <Loader2 className="size-6 animate-spin text-brand" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">Checking your access…</p>
      </FullScreenMessage>
    );
  }

  if (roleQuery.isError) {
    return (
      <FullScreenMessage>
        <ShieldAlert className="size-8 text-destructive" aria-hidden="true" />
        <h1 className="text-xl font-semibold tracking-tight">We couldn't check your access</h1>
        <p className="text-sm text-muted-foreground">
          Please refresh the page and try again. If this keeps happening, make sure the admin
          database setup has been applied.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Link to="/" className={adminBtnSecondary}>
            Back to the portfolio
          </Link>
          <button type="button" onClick={() => void signOut()} className={adminBtnSecondary}>
            Sign out
          </button>
        </div>
      </FullScreenMessage>
    );
  }

  if (!isAdmin) {
    return (
      <FullScreenMessage>
        <ShieldAlert className="size-8 text-brand" aria-hidden="true" />
        <h1 className="text-xl font-semibold tracking-tight">This account can't edit the site</h1>
        <p className="text-sm text-muted-foreground">
          You're signed in as <span className="font-medium text-foreground">{session.email}</span>,
          which isn't an admin account. Sign in with the portfolio owner's email address after
          confirming it.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Link to="/" className={adminBtnSecondary}>
            Back to the portfolio
          </Link>
          <button type="button" onClick={() => void signOut()} className={adminBtnPrimary}>
            Sign out
          </button>
        </div>
      </FullScreenMessage>
    );
  }

  if (contentQuery.isPending) {
    return (
      <FullScreenMessage>
        <Loader2 className="size-6 animate-spin text-brand" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">Loading your portfolio…</p>
      </FullScreenMessage>
    );
  }

  if (contentQuery.isError || !contentQuery.data) {
    return (
      <FullScreenMessage>
        <ShieldAlert className="size-8 text-destructive" aria-hidden="true" />
        <h1 className="text-xl font-semibold tracking-tight">The portfolio content didn't load</h1>
        <p className="text-sm text-muted-foreground">
          Check your connection and try again — nothing has been changed.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => void contentQuery.refetch()}
            className={adminBtnPrimary}
          >
            Try again
          </button>
          <button type="button" onClick={() => void signOut()} className={adminBtnSecondary}>
            Sign out
          </button>
        </div>
      </FullScreenMessage>
    );
  }

  return <AdminPanel initial={contentQuery.data} email={session.email} onSignOut={signOut} />;
}

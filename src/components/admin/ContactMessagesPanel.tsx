import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronDown, ChevronUp, Loader2, Mail, RefreshCw, Reply, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  deleteContactMessage,
  listContactMessages,
  type ContactMessage,
} from "@/lib/contact-admin.functions";

import { adminBtnSecondary, adminDangerBtn, Panel } from "./fields";

type Notice = { tone: "ok" | "error"; text: string };

function formatReceived(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function MessageRow({
  message,
  open,
  onToggle,
  onDelete,
  deleting,
}: {
  message: ContactMessage;
  open: boolean;
  onToggle: () => void;
  onDelete: () => void;
  deleting: boolean;
}) {
  return (
    <li className="overflow-hidden rounded-2xl border border-border bg-surface/60">
      <div className="flex items-center gap-2 p-2.5 sm:p-3">
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-1.5 py-1 text-left"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-brand">
            <Mail className="size-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">
              {message.subject || "(No subject)"}
            </span>
            <span className="mt-0.5 block truncate text-xs text-muted-foreground">
              {message.name} · {message.email} · {formatReceived(message.createdAt)}
            </span>
          </span>
          {open ? (
            <ChevronUp className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          ) : (
            <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          aria-label={`Delete message from ${message.name}`}
          onClick={onDelete}
          disabled={deleting}
          className={adminDangerBtn}
        >
          {deleting ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Trash2 className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {open ? (
        <div className="space-y-4 border-t border-border bg-card p-4 sm:p-5">
          <div className="grid gap-1 text-xs text-muted-foreground sm:grid-cols-2">
            <p>
              <span className="font-semibold text-foreground">{message.name}</span>
              {" · "}
              <a href={`mailto:${message.email}`} className="text-brand hover:underline">
                {message.email}
              </a>
            </p>
            <p className="sm:text-right">Received {formatReceived(message.createdAt)}</p>
          </div>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
            {message.message}
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}
              className={adminBtnSecondary}
            >
              <Reply className="size-4" aria-hidden="true" />
              Reply by email
            </a>
          </div>
        </div>
      ) : null}
    </li>
  );
}

export function ContactMessagesPanel({ email }: { email: string }) {
  const loadMessages = useServerFn(listContactMessages);
  const deleteMessage = useServerFn(deleteContactMessage);
  const queryClient = useQueryClient();
  const [openId, setOpenId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const query = useQuery({
    queryKey: ["admin-contact-messages"],
    queryFn: () => loadMessages(),
    retry: false,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteMessage({ data: { id } }),
    onSuccess: (result, id) => {
      if (!result.ok) {
        setNotice({ tone: "error", text: result.error });
        return;
      }
      if (openId === id) setOpenId(null);
      setNotice({ tone: "ok", text: "Message deleted." });
      void queryClient.invalidateQueries({ queryKey: ["admin-contact-messages"] });
    },
    onError: () => {
      setNotice({
        tone: "error",
        text: "The message couldn't be deleted. Please check your connection and try again.",
      });
    },
    onSettled: () => {
      setDeletingId(null);
    },
  });

  const messages = query.data?.ok ? query.data.messages : [];
  const errorMessage = query.isError
    ? "Messages couldn't be loaded. Please check your connection and try again."
    : query.data && !query.data.ok
      ? query.data.error
      : null;

  const onDelete = (message: ContactMessage) => {
    if (remove.isPending) return;
    setNotice(null);
    setDeletingId(message.id);
    remove.mutate(message.id);
  };

  return (
    <Panel
      title={`Contact messages${query.data?.ok ? ` (${messages.length})` : ""}`}
      description={`Details sent through the contact form on your site appear here. Signed in as ${email}.`}
      actions={
        <button
          type="button"
          onClick={() => {
            setNotice(null);
            void query.refetch();
          }}
          disabled={query.isFetching}
          className={adminBtnSecondary}
        >
          <RefreshCw
            className={`size-4 ${query.isFetching ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          Refresh
        </button>
      }
    >
      {notice ? (
        <p
          role={notice.tone === "error" ? "alert" : "status"}
          className={`rounded-2xl px-4 py-3 text-sm font-medium ${
            notice.tone === "error"
              ? "bg-destructive/10 text-destructive"
              : "bg-brand-soft text-brand"
          }`}
        >
          {notice.text}
        </p>
      ) : null}

      {query.isPending ? (
        <div className="flex items-center gap-2 rounded-2xl border border-dashed border-input px-4 py-4 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-brand" aria-hidden="true" />
          Loading messages…
        </div>
      ) : errorMessage ? (
        <div className="space-y-3 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-4">
          <p role="alert" className="text-sm font-medium text-destructive">
            {errorMessage}
          </p>
          <button type="button" onClick={() => void query.refetch()} className={adminBtnSecondary}>
            Try again
          </button>
        </div>
      ) : messages.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-input px-4 py-4 text-sm text-muted-foreground">
          No messages yet. When someone sends the contact form, their details will appear here.
        </p>
      ) : (
        <ul className="space-y-3">
          {messages.map((message) => (
            <MessageRow
              key={message.id}
              message={message}
              open={openId === message.id}
              onToggle={() => setOpenId(openId === message.id ? null : message.id)}
              onDelete={() => onDelete(message)}
              deleting={deletingId === message.id}
            />
          ))}
        </ul>
      )}
    </Panel>
  );
}

import { Plus, X } from "lucide-react";
import type { ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export const adminInputClass =
  "h-11 rounded-xl border-input bg-background px-3.5 text-base shadow-sm md:text-sm";
export const adminTextareaClass =
  "min-h-[92px] w-full rounded-xl border-input bg-background px-3.5 py-3 text-base shadow-sm md:text-sm";
export const adminSelectClass =
  "h-11 w-full rounded-xl border border-input bg-background px-3.5 text-base shadow-sm focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring md:text-sm";
export const adminBtnPrimary =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-soft transition hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50";
export const adminBtnSecondary =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground transition hover:border-brand hover:text-brand disabled:pointer-events-none disabled:opacity-50";
export const adminIconBtn =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:border-brand hover:text-brand disabled:pointer-events-none disabled:opacity-40";
export const adminDangerBtn =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:border-destructive hover:text-destructive";

export function Panel({
  title,
  description,
  actions,
  children,
  className,
}: {
  title: string;
  description?: string | undefined;
  actions?: ReactNode;
  children: ReactNode;
  className?: string | undefined;
}) {
  return (
    <section
      className={cn("rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-7", className)}
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          {description ? (
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  hint?: string | undefined;
  children: ReactNode;
  className?: string | undefined;
}) {
  return (
    <div className={className}>
      <Label htmlFor={htmlFor} className="mb-2 block text-sm font-medium">
        {label}
      </Label>
      {children}
      {hint ? <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  hint,
  type = "text",
  className,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string | undefined;
  hint?: string | undefined;
  type?: "text" | "email" | "url" | undefined;
  className?: string | undefined;
}) {
  return (
    <Field label={label} htmlFor={id} hint={hint} className={className}>
      <Input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder ?? ""}
        onChange={(event) => onChange(event.target.value)}
        className={adminInputClass}
      />
    </Field>
  );
}

export function TextAreaField({
  id,
  label,
  value,
  onChange,
  placeholder,
  hint,
  rows = 4,
  className,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string | undefined;
  hint?: string | undefined;
  rows?: number | undefined;
  className?: string | undefined;
}) {
  return (
    <Field label={label} htmlFor={id} hint={hint} className={className}>
      <Textarea
        id={id}
        rows={rows}
        value={value}
        placeholder={placeholder ?? ""}
        onChange={(event) => onChange(event.target.value)}
        className={adminTextareaClass}
      />
    </Field>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

export function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  hint,
  className,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  hint?: string | undefined;
  className?: string | undefined;
}) {
  return (
    <Field label={label} htmlFor={id} hint={hint} className={className}>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={adminSelectClass}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

/** Editor for a list of short or long lines (roles, tools, paragraphs, ...). */
export function ListField({
  label,
  items,
  onChange,
  placeholder,
  addLabel = "Add item",
  multiline = false,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string | undefined;
  addLabel?: string | undefined;
  multiline?: boolean | undefined;
}) {
  const change = (index: number, value: string) =>
    onChange(items.map((item, i) => (i === index ? value : item)));
  const remove = (index: number) => onChange(items.filter((_, i) => i !== index));

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-sm font-medium">{label}</span>
        <button
          type="button"
          onClick={() => onChange([...items, ""])}
          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-brand transition hover:bg-brand-soft"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          {addLabel}
        </button>
      </div>
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-input bg-background/60 px-3.5 py-2.5 text-xs text-muted-foreground">
          Nothing added yet.
        </p>
      ) : (
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li key={index} className="flex items-start gap-2">
              {multiline ? (
                <Textarea
                  aria-label={`${label} ${index + 1}`}
                  rows={3}
                  value={item}
                  placeholder={placeholder ?? ""}
                  onChange={(event) => change(index, event.target.value)}
                  className={adminTextareaClass}
                />
              ) : (
                <Input
                  aria-label={`${label} ${index + 1}`}
                  value={item}
                  placeholder={placeholder ?? ""}
                  onChange={(event) => change(index, event.target.value)}
                  className={adminInputClass}
                />
              )}
              <button
                type="button"
                aria-label={`Remove ${label.toLowerCase()} ${index + 1}`}
                onClick={() => remove(index)}
                className={cn(adminDangerBtn, "mt-1")}
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** A bordered card for one entry in a repeatable section (job, qualification, ...). */
export function EntryCard({
  title,
  onRemove,
  removeLabel,
  children,
}: {
  title: string;
  onRemove: () => void;
  removeLabel: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface/70 p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
        <button
          type="button"
          aria-label={removeLabel}
          onClick={onRemove}
          className={adminDangerBtn}
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

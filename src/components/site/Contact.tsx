import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, CheckCircle2, Link2, Mail, MapPin, Phone, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { contactSchema } from "@/lib/contact-schema";
import { submitContact } from "@/lib/contact.functions";

import { useContent } from "./content-context";
import { btnPrimary, Reveal, Section, SectionHeading } from "./ui";

const emptyForm = { name: "", email: "", subject: "", message: "", website: "" };
type Field = "name" | "email" | "subject" | "message";

const labelClass =
  "mb-2 block font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground";

export function Contact() {
  const { contact, personal } = useContent();
  const socials = [
    { label: "LinkedIn", url: contact.linkedin },
    { label: "Behance", url: contact.behance },
    { label: "Instagram", url: contact.instagram },
    { label: "TikTok", url: contact.tiktok },
  ].filter((entry) => entry.url);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [sent, setSent] = useState(false);
  const send = useServerFn(submitContact);
  const mutation = useMutation({
    mutationFn: send,
    onSuccess: (result) => {
      if (result.ok) {
        setSent(true);
        setForm(emptyForm);
      }
    },
  });
  const failed = mutation.isError || mutation.data?.ok === false;

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mutation.isPending) return;
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      const next: Partial<Record<Field, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "name" || key === "email" || key === "subject" || key === "message") {
          next[key] ??= issue.message;
        }
      }
      setErrors(next);
      return;
    }
    setErrors({});
    mutation.mutate({ data: parsed.data });
  };

  const field = (name: Field) => ({
    id: `contact-${name}`,
    name,
    value: form[name],
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
    onChange: (event: { target: { value: string } }) =>
      setForm((prev) => ({ ...prev, [name]: event.target.value })),
    className: "h-12 rounded-xl bg-background px-4 text-base md:text-sm",
  });

  const error = (name: Field) =>
    errors[name] ? (
      <p id={`contact-${name}-error`} className="mt-1.5 text-xs font-medium text-destructive">
        {errors[name]}
      </p>
    ) : null;

  return (
    <Section id="contact" tone="ink" spotlight>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
        <div>
          <SectionHeading
            id="contact"
            index="09"
            inverse
            eyebrow="Contact"
            title="Have a Project in Mind?"
            accent="Let's Create Something Great."
          />
          <Reveal>
            <ul className="stagger-list space-y-3">
              {contact.email ? (
                <li className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur transition-[transform,border-color] duration-500 ease-lux hover:-translate-y-0.5 hover:border-coral/40">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-coral">
                    <Mail className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-mono text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-on-ink/55">
                      Email
                    </span>
                    <a
                      href={`mailto:${contact.email}`}
                      className="mt-0.5 block truncate text-sm font-semibold text-on-ink transition hover:text-coral sm:text-base"
                    >
                      {contact.email}
                    </a>
                  </span>
                </li>
              ) : null}
              {contact.phone ? (
                <li className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur transition-[transform,border-color] duration-500 ease-lux hover:-translate-y-0.5 hover:border-coral/40">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-coral">
                    <Phone className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-mono text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-on-ink/55">
                      Phone
                    </span>
                    <a
                      href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`}
                      className="mt-0.5 block text-sm font-semibold text-on-ink transition hover:text-coral sm:text-base"
                    >
                      {contact.phone}
                    </a>
                  </span>
                </li>
              ) : null}
              <li className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur transition-[transform,border-color] duration-500 ease-lux hover:-translate-y-0.5 hover:border-coral/40">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-coral">
                  <MapPin className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-mono text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-on-ink/55">
                    Location
                  </span>
                  <span className="mt-0.5 block text-sm font-semibold text-on-ink sm:text-base">
                    {personal.location}
                  </span>
                </span>
              </li>
            </ul>
            {socials.length > 0 ? (
              <ul className="mt-7 flex flex-wrap gap-2">
                {socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 text-sm font-semibold text-on-ink transition duration-300 hover:-translate-y-0.5 hover:border-coral hover:text-coral"
                    >
                      <Link2 className="size-4" aria-hidden="true" />
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </Reveal>
        </div>

        <Reveal delay={120} variant="scale">
          <div className="rounded-[2rem] border border-foreground/10 bg-card p-6 text-card-foreground shadow-lift sm:p-9">
            {sent ? (
              <div
                role="status"
                className="rise flex min-h-80 flex-col items-center justify-center text-center"
              >
                <span className="mb-5 flex size-16 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <CheckCircle2 className="size-8" aria-hidden="true" />
                </span>
                <h3 className="font-display text-3xl font-medium tracking-tight">Message sent</h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  Thank you for reaching out. Your message has been received.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    mutation.reset();
                  }}
                  className="mt-6 text-sm font-semibold text-brand"
                >
                  <span className="link-line">Send another message</span>
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="grid gap-5">
                <div className="mb-1 flex items-center justify-between gap-3">
                  <p className="flex items-center gap-2 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-coral" />
                    Project enquiry
                  </p>
                  <ArrowUpRight className="size-4 text-brand" aria-hidden="true" />
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="contact-name" className={labelClass}>
                      Name
                    </Label>
                    <Input {...field("name")} autoComplete="name" maxLength={100} />
                    {error("name")}
                  </div>
                  <div>
                    <Label htmlFor="contact-email" className={labelClass}>
                      Email
                    </Label>
                    <Input {...field("email")} type="email" autoComplete="email" maxLength={255} />
                    {error("email")}
                  </div>
                </div>
                <div>
                  <Label htmlFor="contact-subject" className={labelClass}>
                    Subject
                  </Label>
                  <Input {...field("subject")} maxLength={150} />
                  {error("subject")}
                </div>
                <div>
                  <Label htmlFor="contact-message" className={labelClass}>
                    Message
                  </Label>
                  <Textarea
                    {...field("message")}
                    rows={6}
                    maxLength={5000}
                    className="rounded-xl bg-background px-4 py-3 text-base md:text-sm"
                  />
                  {error("message")}
                </div>
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, website: event.target.value }))
                    }
                  />
                </div>
                {failed ? (
                  <p
                    role="alert"
                    className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive"
                  >
                    Your message could not be sent. Please try again
                    {contact.email ? " or email me directly." : "."}
                  </p>
                ) : null}
                <button
                  type="submit"
                  disabled={mutation.isPending}
                  className={`${btnPrimary} w-full disabled:pointer-events-none disabled:opacity-60`}
                >
                  {mutation.isPending ? "Sending…" : "Send Message"}
                  <Send
                    className="size-4 transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </button>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

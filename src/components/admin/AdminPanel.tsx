import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LogOut, Plus } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { certificationTypes, type SiteContent } from "@/lib/content-schema";
import { saveSiteContent } from "@/lib/content.functions";

import {
  adminBtnPrimary,
  adminBtnSecondary,
  EntryCard,
  ListField,
  Panel,
  SelectField,
  TextAreaField,
  TextField,
} from "./fields";
import { ContactMessagesPanel } from "./ContactMessagesPanel";
import { HeroImageEditor } from "./HeroImageEditor";
import { MediaUploadField } from "./MediaUploadField";
import { ProjectsEditor } from "./ProjectsEditor";
import { WorksEditor } from "./WorksEditor";

export interface AdminPanelProps {
  initial: SiteContent;
  email: string;
  onSignOut: () => void | Promise<void>;
}

const tabs: { value: string; label: string }[] = [
  { value: "home", label: "Home" },
  { value: "about", label: "About" },
  { value: "skills", label: "Skills" },
  { value: "experience", label: "Experience" },
  { value: "projects", label: "Projects" },
  { value: "portfolio", label: "Portfolio" },
  { value: "contact", label: "Contact" },
  { value: "education", label: "Education" },
  { value: "services", label: "Services" },
];

const cloneContent = (content: SiteContent): SiteContent =>
  JSON.parse(JSON.stringify(content)) as SiteContent;

type Feedback = { tone: "ok" | "error"; text: string };

export function AdminPanel({ initial, email, onSignOut }: AdminPanelProps) {
  const [baseline, setBaseline] = useState<SiteContent>(initial);
  const [draft, setDraft] = useState<SiteContent>(initial);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const dirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(baseline),
    [draft, baseline],
  );

  const update = useCallback((change: (next: SiteContent) => void) => {
    setFeedback(null);
    setDraft((prev) => {
      const next = cloneContent(prev);
      change(next);
      return next;
    });
  }, []);

  const saveFn = useServerFn(saveSiteContent);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (content: SiteContent) => saveFn({ data: content }),
    onSuccess: (result) => {
      if (!result.ok) {
        setFeedback({ tone: "error", text: result.error });
        return;
      }
      setBaseline(result.content);
      setDraft(result.content);
      setFeedback({ tone: "ok", text: "Saved — your changes are now live on the site." });
      void queryClient.invalidateQueries({ queryKey: ["site-content"] });
    },
    onError: () => {
      setFeedback({
        tone: "error",
        text: "Your changes couldn't be saved. Please check your connection and try again.",
      });
    },
  });

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const onSave = () => {
    if (!dirty || mutation.isPending) return;
    setFeedback(null);
    mutation.mutate(draft);
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await onSignOut();
    } finally {
      setSigningOut(false);
    }
  };

  const statusText = mutation.isPending
    ? "Saving…"
    : feedback
      ? feedback.text
      : dirty
        ? "You have unsaved changes."
        : "Everything is saved.";
  const isError = feedback?.tone === "error";

  return (
    <div className="min-h-screen bg-surface pb-20">
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-2 px-5 py-3 sm:px-8">
          <div className="mr-auto min-w-0">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-brand">
              Portfolio admin
            </p>
            <p className="truncate text-sm text-muted-foreground">{email}</p>
          </div>
          <a href="/" target="_blank" rel="noreferrer" className={adminBtnSecondary}>
            View site
          </a>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            disabled={signingOut}
            className={adminBtnSecondary}
          >
            <LogOut className="size-4" aria-hidden="true" />
            Sign out
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={!dirty || mutation.isPending}
            className={`${adminBtnPrimary} shadow-none`}
          >
            Save changes
          </button>
        </div>
        <div
          role={isError ? "alert" : "status"}
          className={`border-t border-border px-5 py-2 text-center text-xs font-medium sm:px-8 ${
            isError
              ? "bg-destructive/10 text-destructive"
              : feedback?.tone === "ok"
                ? "bg-brand-soft text-brand"
                : "text-muted-foreground"
          }`}
        >
          {statusText}
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-5 pt-6 sm:px-8">
        <Tabs defaultValue="home" className="gap-0">
          <div className="-mx-5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
            <TabsList className="h-auto w-max min-w-full justify-start gap-1 rounded-2xl border border-border bg-card p-1.5 text-muted-foreground shadow-soft">
              {tabs.map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="h-9 rounded-xl px-3.5 text-sm font-semibold whitespace-nowrap data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {/* ---------------------------------------------------------------- Home */}
          <TabsContent value="home" className="mt-6 space-y-6">
            <HeroImageEditor
              photo={draft.personal.photo}
              initials={draft.personal.initials}
              onChange={(photo) => update((next) => void (next.personal.photo = photo))}
            />

            <Panel
              title="Home"
              description="Everything else in the hero section of the home page. Empty fields are hidden."
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  id="personal-name"
                  label="Name"
                  value={draft.personal.name}
                  onChange={(value) => update((next) => void (next.personal.name = value))}
                />
                <TextField
                  id="personal-initials"
                  label="Initials"
                  value={draft.personal.initials}
                  onChange={(value) => update((next) => void (next.personal.initials = value))}
                  hint="Shown as a monogram when there is no photo."
                />
              </div>
              <TextField
                id="personal-title"
                label="Professional title"
                value={draft.personal.title}
                onChange={(value) => update((next) => void (next.personal.title = value))}
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  id="personal-location"
                  label="Location"
                  value={draft.personal.location}
                  onChange={(value) => update((next) => void (next.personal.location = value))}
                />
                <ListField
                  label="Roles"
                  items={draft.personal.roles}
                  onChange={(items) => update((next) => void (next.personal.roles = items))}
                  addLabel="Add role"
                  placeholder="e.g. Video Editor"
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  id="personal-headline-1"
                  label="Headline line 1"
                  value={draft.personal.headline[0]}
                  onChange={(value) => update((next) => void (next.personal.headline[0] = value))}
                />
                <TextField
                  id="personal-headline-2"
                  label="Headline line 2"
                  value={draft.personal.headline[1]}
                  onChange={(value) => update((next) => void (next.personal.headline[1] = value))}
                />
              </div>
              <TextAreaField
                id="personal-intro"
                label="Intro"
                rows={5}
                value={draft.personal.intro}
                onChange={(value) => update((next) => void (next.personal.intro = value))}
              />
              <MediaUploadField
                id="personal-cv"
                label="CV URL (PDF)"
                kind="pdf"
                folder="cv"
                value={draft.personal.cvUrl}
                placeholder="/api/public/media/cv/…, https://… or a Google Drive file link"
                hint="Upload a PDF from your device, paste a PDF link, or paste a Google Drive file link. The Download CV button appears once this is set."
                onChange={(value) => update((next) => void (next.personal.cvUrl = value))}
              />
            </Panel>
          </TabsContent>

          {/* -------------------------------------------------------------- About */}
          <TabsContent value="about" className="mt-6 space-y-6">
            <Panel
              title="About text"
              description="Each entry is one paragraph in the About section."
            >
              <ListField
                label="Paragraphs"
                items={draft.about.paragraphs}
                multiline
                addLabel="Add paragraph"
                onChange={(items) => update((next) => void (next.about.paragraphs = items))}
              />
            </Panel>

            <Panel
              title="Highlights"
              description="Small cards shown beside the About text."
              actions={
                <button
                  type="button"
                  className={adminBtnSecondary}
                  onClick={() =>
                    update((next) => {
                      next.about.highlights.push({ label: "", items: [] });
                    })
                  }
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Add highlight
                </button>
              }
            >
              {draft.about.highlights.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-input px-4 py-3 text-sm text-muted-foreground">
                  No highlights yet.
                </p>
              ) : (
                draft.about.highlights.map((highlight, index) => (
                  <EntryCard
                    key={index}
                    title={highlight.label || `Highlight ${index + 1}`}
                    removeLabel={`Remove highlight ${index + 1}`}
                    onRemove={() =>
                      update((next) => {
                        next.about.highlights.splice(index, 1);
                      })
                    }
                  >
                    <TextField
                      id={`about-highlight-${index}-label`}
                      label="Label"
                      value={highlight.label}
                      onChange={(value) =>
                        update((next) => {
                          const entry = next.about.highlights[index];
                          if (entry) entry.label = value;
                        })
                      }
                    />
                    <ListField
                      label="Items"
                      items={highlight.items}
                      addLabel="Add item"
                      onChange={(items) =>
                        update((next) => {
                          const entry = next.about.highlights[index];
                          if (entry) entry.items = items;
                        })
                      }
                    />
                  </EntryCard>
                ))
              )}
            </Panel>
          </TabsContent>

          {/* ------------------------------------------------------------- Skills */}
          <TabsContent value="skills" className="mt-6 space-y-6">
            <Panel
              title="Creative skills"
              description="Each card lists what you do, the tools you use and where you apply it."
              actions={
                <button
                  type="button"
                  className={adminBtnSecondary}
                  onClick={() =>
                    update((next) => {
                      next.creativeSkills.push({ name: "", summary: "", tools: [], areas: [] });
                    })
                  }
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Add skill
                </button>
              }
            >
              {draft.creativeSkills.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-input px-4 py-3 text-sm text-muted-foreground">
                  No creative skills yet.
                </p>
              ) : (
                draft.creativeSkills.map((skill, index) => (
                  <EntryCard
                    key={index}
                    title={skill.name || `Skill ${index + 1}`}
                    removeLabel={`Remove skill ${index + 1}`}
                    onRemove={() =>
                      update((next) => {
                        next.creativeSkills.splice(index, 1);
                      })
                    }
                  >
                    <div className="grid gap-5 sm:grid-cols-2">
                      <TextField
                        id={`skill-${index}-name`}
                        label="Name"
                        value={skill.name}
                        onChange={(value) =>
                          update((next) => {
                            const entry = next.creativeSkills[index];
                            if (entry) entry.name = value;
                          })
                        }
                      />
                      <TextField
                        id={`skill-${index}-summary`}
                        label="Summary"
                        value={skill.summary}
                        onChange={(value) =>
                          update((next) => {
                            const entry = next.creativeSkills[index];
                            if (entry) entry.summary = value;
                          })
                        }
                      />
                    </div>
                    <ListField
                      label="Tools"
                      items={skill.tools}
                      addLabel="Add tool"
                      placeholder="e.g. Canva"
                      onChange={(items) =>
                        update((next) => {
                          const entry = next.creativeSkills[index];
                          if (entry) entry.tools = items;
                        })
                      }
                    />
                    <ListField
                      label="Areas"
                      items={skill.areas}
                      addLabel="Add area"
                      onChange={(items) =>
                        update((next) => {
                          const entry = next.creativeSkills[index];
                          if (entry) entry.areas = items;
                        })
                      }
                    />
                  </EntryCard>
                ))
              )}
            </Panel>

            <Panel title="Technical knowledge">
              <TextField
                id="technical-name"
                label="Section title"
                value={draft.technicalSkills.name}
                onChange={(value) => update((next) => void (next.technicalSkills.name = value))}
              />
              <TextAreaField
                id="technical-summary"
                label="Summary"
                value={draft.technicalSkills.summary}
                onChange={(value) => update((next) => void (next.technicalSkills.summary = value))}
              />
              <ListField
                label="Items"
                items={draft.technicalSkills.items}
                addLabel="Add item"
                onChange={(items) => update((next) => void (next.technicalSkills.items = items))}
              />
            </Panel>
          </TabsContent>

          {/* --------------------------------------------------------- Experience */}
          <TabsContent value="experience" className="mt-6">
            <Panel
              title="Experience"
              description="Jobs and roles, shown in the Experience timeline."
              actions={
                <button
                  type="button"
                  className={adminBtnSecondary}
                  onClick={() =>
                    update((next) => {
                      next.experience.push({
                        company: "",
                        position: "",
                        period: "",
                        responsibilities: [],
                        tools: [],
                        workIds: [],
                      });
                    })
                  }
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Add role
                </button>
              }
            >
              {draft.experience.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-input px-4 py-3 text-sm text-muted-foreground">
                  No roles yet.
                </p>
              ) : (
                draft.experience.map((job, index) => (
                  <EntryCard
                    key={index}
                    title={job.company || job.position || `Role ${index + 1}`}
                    removeLabel={`Remove role ${index + 1}`}
                    onRemove={() =>
                      update((next) => {
                        next.experience.splice(index, 1);
                      })
                    }
                  >
                    <div className="grid gap-5 sm:grid-cols-2">
                      <TextField
                        id={`experience-${index}-company`}
                        label="Company"
                        value={job.company}
                        onChange={(value) =>
                          update((next) => {
                            const entry = next.experience[index];
                            if (entry) entry.company = value;
                          })
                        }
                      />
                      <TextField
                        id={`experience-${index}-position`}
                        label="Position"
                        value={job.position}
                        onChange={(value) =>
                          update((next) => {
                            const entry = next.experience[index];
                            if (entry) entry.position = value;
                          })
                        }
                      />
                    </div>
                    <TextField
                      id={`experience-${index}-period`}
                      label="Period"
                      value={job.period}
                      placeholder="e.g. 2023 – Present"
                      hint="Leave empty to hide the dates."
                      onChange={(value) =>
                        update((next) => {
                          const entry = next.experience[index];
                          if (entry) entry.period = value;
                        })
                      }
                    />
                    <ListField
                      label="Responsibilities"
                      items={job.responsibilities}
                      multiline
                      addLabel="Add responsibility"
                      onChange={(items) =>
                        update((next) => {
                          const entry = next.experience[index];
                          if (entry) entry.responsibilities = items;
                        })
                      }
                    />
                    <ListField
                      label="Tools"
                      items={job.tools}
                      addLabel="Add tool"
                      onChange={(items) =>
                        update((next) => {
                          const entry = next.experience[index];
                          if (entry) entry.tools = items;
                        })
                      }
                    />
                    <fieldset>
                      <legend className="mb-2 text-sm font-medium">Related work</legend>
                      {draft.works.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-input bg-background/60 px-3.5 py-2.5 text-xs text-muted-foreground">
                          Add work in the Work &amp; Projects tab to link it to this role.
                        </p>
                      ) : (
                        <ul className="grid gap-2 sm:grid-cols-2">
                          {draft.works.map((work) => {
                            const inputId = `experience-${index}-work-${work.id}`;
                            const checked = job.workIds.includes(work.id);
                            return (
                              <li key={work.id}>
                                <label
                                  htmlFor={inputId}
                                  className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2 text-sm"
                                >
                                  <input
                                    id={inputId}
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(event) => {
                                      const isChecked = event.target.checked;
                                      update((next) => {
                                        const entry = next.experience[index];
                                        if (!entry) return;
                                        if (isChecked) {
                                          if (!entry.workIds.includes(work.id)) {
                                            entry.workIds.push(work.id);
                                          }
                                        } else {
                                          entry.workIds = entry.workIds.filter(
                                            (id) => id !== work.id,
                                          );
                                        }
                                      });
                                    }}
                                    className="size-4 accent-[var(--brand)]"
                                  />
                                  <span className="truncate">{work.title || "Untitled work"}</span>
                                </label>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </fieldset>
                  </EntryCard>
                ))
              )}
            </Panel>
          </TabsContent>

          {/* ---------------------------------------------------------- Education */}
          <TabsContent value="education" className="mt-6 space-y-6">
            <Panel
              title="Education"
              actions={
                <button
                  type="button"
                  className={adminBtnSecondary}
                  onClick={() =>
                    update((next) => {
                      next.education.push({
                        qualification: "",
                        institution: "",
                        period: "",
                        result: "",
                        notes: "",
                      });
                    })
                  }
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Add education
                </button>
              }
            >
              {draft.education.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-input px-4 py-3 text-sm text-muted-foreground">
                  No education entries yet.
                </p>
              ) : (
                draft.education.map((entry, index) => (
                  <EntryCard
                    key={index}
                    title={entry.qualification || `Qualification ${index + 1}`}
                    removeLabel={`Remove education ${index + 1}`}
                    onRemove={() =>
                      update((next) => {
                        next.education.splice(index, 1);
                      })
                    }
                  >
                    <TextField
                      id={`education-${index}-qualification`}
                      label="Qualification"
                      value={entry.qualification}
                      onChange={(value) =>
                        update((next) => {
                          const item = next.education[index];
                          if (item) item.qualification = value;
                        })
                      }
                    />
                    <div className="grid gap-5 sm:grid-cols-2">
                      <TextField
                        id={`education-${index}-institution`}
                        label="Institution"
                        value={entry.institution}
                        onChange={(value) =>
                          update((next) => {
                            const item = next.education[index];
                            if (item) item.institution = value;
                          })
                        }
                      />
                      <TextField
                        id={`education-${index}-period`}
                        label="Period"
                        value={entry.period}
                        onChange={(value) =>
                          update((next) => {
                            const item = next.education[index];
                            if (item) item.period = value;
                          })
                        }
                      />
                    </div>
                    <TextField
                      id={`education-${index}-result`}
                      label="Result"
                      value={entry.result}
                      onChange={(value) =>
                        update((next) => {
                          const item = next.education[index];
                          if (item) item.result = value;
                        })
                      }
                    />
                    <TextAreaField
                      id={`education-${index}-notes`}
                      label="Notes"
                      rows={3}
                      value={entry.notes}
                      onChange={(value) =>
                        update((next) => {
                          const item = next.education[index];
                          if (item) item.notes = value;
                        })
                      }
                    />
                  </EntryCard>
                ))
              )}
            </Panel>

            <Panel
              title="Certifications"
              description="The Certifications section appears as soon as one entry is added."
              actions={
                <button
                  type="button"
                  className={adminBtnSecondary}
                  onClick={() =>
                    update((next) => {
                      next.certifications.push({
                        title: "",
                        issuer: "",
                        date: "",
                        type: "Certificate",
                        url: "",
                      });
                    })
                  }
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Add certification
                </button>
              }
            >
              {draft.certifications.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-input px-4 py-3 text-sm text-muted-foreground">
                  No certifications yet.
                </p>
              ) : (
                draft.certifications.map((cert, index) => (
                  <EntryCard
                    key={index}
                    title={cert.title || `Certification ${index + 1}`}
                    removeLabel={`Remove certification ${index + 1}`}
                    onRemove={() =>
                      update((next) => {
                        next.certifications.splice(index, 1);
                      })
                    }
                  >
                    <TextField
                      id={`cert-${index}-title`}
                      label="Title"
                      value={cert.title}
                      onChange={(value) =>
                        update((next) => {
                          const entry = next.certifications[index];
                          if (entry) entry.title = value;
                        })
                      }
                    />
                    <div className="grid gap-5 sm:grid-cols-2">
                      <TextField
                        id={`cert-${index}-issuer`}
                        label="Issuer"
                        value={cert.issuer}
                        onChange={(value) =>
                          update((next) => {
                            const entry = next.certifications[index];
                            if (entry) entry.issuer = value;
                          })
                        }
                      />
                      <TextField
                        id={`cert-${index}-date`}
                        label="Date"
                        value={cert.date}
                        onChange={(value) =>
                          update((next) => {
                            const entry = next.certifications[index];
                            if (entry) entry.date = value;
                          })
                        }
                      />
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <SelectField
                        id={`cert-${index}-type`}
                        label="Type"
                        value={cert.type}
                        options={certificationTypes.map((type) => ({ value: type, label: type }))}
                        onChange={(value) =>
                          update((next) => {
                            const entry = next.certifications[index];
                            if (entry) entry.type = value as (typeof certificationTypes)[number];
                          })
                        }
                      />
                      <TextField
                        id={`cert-${index}-url`}
                        label="Link"
                        value={cert.url}
                        placeholder="https://…"
                        onChange={(value) =>
                          update((next) => {
                            const entry = next.certifications[index];
                            if (entry) entry.url = value;
                          })
                        }
                      />
                    </div>
                  </EntryCard>
                ))
              )}
            </Panel>
          </TabsContent>

          {/* ----------------------------------------------------------- Services */}
          <TabsContent value="services" className="mt-6">
            <Panel
              title="Services"
              description="What you offer, shown in the Services section."
              actions={
                <button
                  type="button"
                  className={adminBtnSecondary}
                  onClick={() =>
                    update((next) => {
                      next.services.push({ name: "", description: "", items: [] });
                    })
                  }
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Add service
                </button>
              }
            >
              {draft.services.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-input px-4 py-3 text-sm text-muted-foreground">
                  No services yet.
                </p>
              ) : (
                draft.services.map((service, index) => (
                  <EntryCard
                    key={index}
                    title={service.name || `Service ${index + 1}`}
                    removeLabel={`Remove service ${index + 1}`}
                    onRemove={() =>
                      update((next) => {
                        next.services.splice(index, 1);
                      })
                    }
                  >
                    <TextField
                      id={`service-${index}-name`}
                      label="Name"
                      value={service.name}
                      onChange={(value) =>
                        update((next) => {
                          const entry = next.services[index];
                          if (entry) entry.name = value;
                        })
                      }
                    />
                    <TextAreaField
                      id={`service-${index}-description`}
                      label="Description"
                      rows={3}
                      value={service.description}
                      onChange={(value) =>
                        update((next) => {
                          const entry = next.services[index];
                          if (entry) entry.description = value;
                        })
                      }
                    />
                    <ListField
                      label="Items"
                      items={service.items}
                      addLabel="Add item"
                      onChange={(items) =>
                        update((next) => {
                          const entry = next.services[index];
                          if (entry) entry.items = items;
                        })
                      }
                    />
                  </EntryCard>
                ))
              )}
            </Panel>
          </TabsContent>

          {/* ------------------------------------------------------------ Projects */}
          <TabsContent value="projects" className="mt-6">
            <ProjectsEditor
              projectGroups={draft.projectGroups}
              works={draft.works}
              onChange={(projectGroups, works) =>
                update((next) => {
                  next.projectGroups = projectGroups;
                  next.works = works;
                })
              }
            />
          </TabsContent>

          {/* ----------------------------------------------------------- Portfolio */}
          <TabsContent value="portfolio" className="mt-6">
            <WorksEditor
              works={draft.works}
              projectGroups={draft.projectGroups}
              onChange={(works) => update((next) => void (next.works = works))}
            />
          </TabsContent>

          {/* ------------------------------------------------------------- Contact */}
          <TabsContent value="contact" className="mt-6 space-y-6">
            <ContactMessagesPanel email={email} />

            <Panel
              title="Contact & social links"
              description="Shown in the Contact section and footer across the site. Leave anything you don't want to show empty."
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  id="contact-email"
                  label="Email"
                  type="email"
                  value={draft.contact.email}
                  onChange={(value) => update((next) => void (next.contact.email = value))}
                />
                <TextField
                  id="contact-phone"
                  label="Phone"
                  value={draft.contact.phone}
                  onChange={(value) => update((next) => void (next.contact.phone = value))}
                  placeholder="e.g. +94 77 123 4567"
                />
                <TextField
                  id="contact-linkedin"
                  label="LinkedIn"
                  value={draft.contact.linkedin}
                  onChange={(value) => update((next) => void (next.contact.linkedin = value))}
                  placeholder="https://www.linkedin.com/in/…"
                />
                <TextField
                  id="contact-behance"
                  label="Behance"
                  value={draft.contact.behance}
                  onChange={(value) => update((next) => void (next.contact.behance = value))}
                  placeholder="https://www.behance.net/…"
                />
                <TextField
                  id="contact-instagram"
                  label="Instagram"
                  value={draft.contact.instagram}
                  onChange={(value) => update((next) => void (next.contact.instagram = value))}
                  placeholder="https://www.instagram.com/…"
                />
                <TextField
                  id="contact-tiktok"
                  label="TikTok"
                  value={draft.contact.tiktok}
                  onChange={(value) => update((next) => void (next.contact.tiktok = value))}
                  placeholder="https://www.tiktok.com/@…"
                />
              </div>
            </Panel>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

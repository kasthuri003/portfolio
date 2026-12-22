import { Plus } from "lucide-react";

import { workCategories } from "@/data/portfolio";
import { createEmptyProjectGroup, slugify, uniqueId } from "@/lib/admin-helpers";
import type { ProjectGroup, WorkCategory, WorkItem } from "@/lib/content-schema";

import {
  adminBtnSecondary,
  EntryCard,
  ListField,
  Panel,
  SelectField,
  TextAreaField,
  TextField,
} from "./fields";

export interface ProjectsEditorProps {
  projectGroups: ProjectGroup[];
  works: WorkItem[];
  onChange: (projectGroups: ProjectGroup[], works: WorkItem[]) => void;
}

export function ProjectsEditor({ projectGroups, works, onChange }: ProjectsEditorProps) {
  const addGroup = () => {
    const entry = createEmptyProjectGroup(projectGroups.map((group) => group.id));
    onChange([...projectGroups, entry], works);
  };

  const removeGroup = (index: number) => {
    const removed = projectGroups[index];
    if (!removed) return;
    const nextGroups = projectGroups.filter((_, i) => i !== index);
    // Work items stay in the Portfolio gallery; they just stop being featured under a track.
    const nextWorks = works.map((work) =>
      work.project === removed.id ? { ...work, project: "" } : work,
    );
    onChange(nextGroups, nextWorks);
  };

  const patchGroup = (index: number, patch: Partial<ProjectGroup>) => {
    onChange(
      projectGroups.map((group, i) => (i === index ? { ...group, ...patch } : group)),
      works,
    );
  };

  const changeGroupId = (index: number, raw: string) => {
    const current = projectGroups[index];
    if (!current) return;
    const taken = projectGroups.filter((_, i) => i !== index).map((group) => group.id);
    const nextId = uniqueId(slugify(raw) || "project", taken);
    if (nextId === current.id) return;
    onChange(
      projectGroups.map((group, i) => (i === index ? { ...group, id: nextId } : group)),
      works.map((work) => (work.project === current.id ? { ...work, project: nextId } : work)),
    );
  };

  return (
    <Panel
      title={`Project tracks (${projectGroups.length})`}
      description="Each track is a section on the Projects page (/projects) and a card on the home page. Link work items to a track from the Portfolio tab."
      actions={
        <button type="button" className={adminBtnSecondary} onClick={addGroup}>
          <Plus className="size-4" aria-hidden="true" />
          Add project track
        </button>
      }
    >
      {projectGroups.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-input px-4 py-3 text-sm text-muted-foreground">
          No project tracks yet. Add one to feature your work on the Projects page.
        </p>
      ) : (
        projectGroups.map((group, index) => {
          const linked = works.filter((work) => work.project === group.id).length;
          return (
            <EntryCard
              key={index}
              title={group.title || `Project track ${index + 1}`}
              removeLabel={`Remove project track ${index + 1}`}
              onRemove={() => removeGroup(index)}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  id={`project-${index}-title`}
                  label="Title"
                  value={group.title}
                  placeholder="e.g. Product Promotional Videos"
                  onChange={(value) => patchGroup(index, { title: value })}
                />
                <SelectField
                  id={`project-${index}-category`}
                  label="Category"
                  value={group.category}
                  options={workCategories.map((category) => ({
                    value: category.id,
                    label: category.label,
                  }))}
                  onChange={(value) => patchGroup(index, { category: value as WorkCategory })}
                />
              </div>

              <TextAreaField
                id={`project-${index}-description`}
                label="Description"
                rows={3}
                value={group.description}
                placeholder="A sentence about what this track covers."
                onChange={(value) => patchGroup(index, { description: value })}
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <ListField
                  label="Skills this track draws on"
                  items={group.skills}
                  addLabel="Add skill"
                  placeholder="e.g. Graphic Design"
                  onChange={(items) => patchGroup(index, { skills: items })}
                />
                <ListField
                  label="Services this track draws on"
                  items={group.services}
                  addLabel="Add service"
                  placeholder="e.g. Graphic Design"
                  onChange={(items) => patchGroup(index, { services: items })}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Names are matched against your Skills and Services tabs. {linked}{" "}
                {linked === 1 ? "work item is" : "work items are"} linked to this track.
              </p>

              <TextField
                id={`project-${index}-id`}
                label="Anchor ID"
                value={group.id}
                hint="Used in the /projects page link (#id) and to connect work items. Changing it updates linked work automatically."
                onChange={(value) => changeGroupId(index, value)}
              />
            </EntryCard>
          );
        })
      )}
    </Panel>
  );
}

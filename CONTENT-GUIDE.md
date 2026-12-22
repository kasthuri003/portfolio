# Updating the portfolio

There are two ways to update the site:

- **Admin panel (no code):** sign in at `/admin` with the owner's email, edit every section, and press **Save changes**. Changes go live as soon as you save.
- **Code (fallback):** edit `src/data/portfolio.ts`. This file supplies the starting content and is also used whenever nothing has been saved from the admin panel yet; once the owner saves from `/admin`, the saved copy in the database is what visitors see. Anything left empty (`""` or `[]`) is hidden, so unconfirmed details never appear.

## Admin panel (`/admin`)

Every page field is hidden when empty. Only the owner's account (auto-granted the admin role after email confirmation) can open `/admin` and save.

| Tab        | What you can edit                                                                                                                         |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Home       | Hero image (upload from your device or paste an image URL), name, initials, title, location, roles, headline lines, intro, CV URL         |
| About      | Paragraphs and highlight cards                                                                                                            |
| Skills     | Creative skills (summary, tools, areas) and technical knowledge                                                                           |
| Experience | Jobs (company, position, period, responsibilities, tools) and which works link to each job                                                |
| Projects   | Project tracks shown on the Projects page (title, category, description, linked skills/services, anchor ID) — add, edit or remove         |
| Portfolio  | Portfolio work items — add manually, edit, reorder, remove, and import from TikTok / Instagram / YouTube links                            |
| Contact    | Contact messages sent from the site's contact form (read, reply by email, delete) plus email, phone, LinkedIn, Behance, Instagram, TikTok |
| Education  | Education entries and certifications                                                                                                      |
| Services   | Service cards and their items                                                                                                             |

### Adding work from TikTok, Instagram or YouTube links

1. Open the **Portfolio** tab.
2. In **Add videos from TikTok or Instagram**, pick the project to add them to (or "Portfolio gallery only").
3. Paste one or more links (one per line). Short TikTok share links (`vm.tiktok.com` / `vt.tiktok.com`) work.
4. Press **Fetch & add**. The title, creator and aspect ratio are fetched automatically, and a cover is pulled live on the site (no expiring CDN URL is stored).
5. Review/edit the new items, then press **Save changes** to publish.

Work added from a link plays inline on the site, and the same fetch powers the live covers on Portfolio cards and on the Projects page (`/projects`).

## Editing in code (fallback)

| To change                                          | Edit in `src/data/portfolio.ts`                                                  |
| -------------------------------------------------- | -------------------------------------------------------------------------------- |
| Name, title, intro, location                       | `personal`                                                                       |
| Hero / profile photo                               | `personal.photo` — or use **Home → Hero image** in the admin panel to upload one |
| Download CV button                                 | `personal.cvUrl` (PDF URL) — the button appears once this is set                 |
| Email, phone, LinkedIn, Behance, Instagram, TikTok | `contact`                                                                        |
| About text and highlight cards                     | `about`                                                                          |
| Skills and tools                                   | `creativeSkills`, `technicalSkills`                                              |
| Jobs: dates, duties, tools                         | `experience` (`period`, `responsibilities`, `tools`)                             |
| Education details                                  | `education` (`institution`, `period`, `result`)                                  |
| Certificates                                       | `certifications` — the section appears with the first entry                      |
| Services                                           | `services`                                                                       |
| Project tracks                                     | `projectGroups`                                                                  |
| Work samples                                       | `works`                                                                          |

## Adding work (code)

Add one entry to `works` per piece. The file has copy-ready examples.

- **TikTok, Instagram or YouTube**: paste the share link in `link`. The site embeds and plays it; short TikTok share links work too.
- **Image**: put the image URL in `image`.
- **Video file**: put the video URL in `video` (and optionally a cover in `image`).
- `category` decides which Portfolio filter it appears under.
- `project` (optional) also features it on the Projects page (`/projects`).
- To link a piece to a job, add its `id` to that job's `workIds`.

The easiest way to add files is to upload them in the Lovable chat and ask for them to be added.

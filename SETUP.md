# Running on your own free Supabase project

This site works with any standard Supabase project. Follow these steps once to replace Lovable Cloud's backend and mailer with your own free Supabase project (and optionally free Resend emails for the contact form).

## 1. Create the Supabase project

1. Sign up at [supabase.com](https://supabase.com) and create a new project (the free tier is enough).
2. Wait for the database to finish provisioning.

## 2. Create the tables, roles and storage rules

Open **SQL Editor** in your Supabase dashboard and run these two files from this repo, in order (copy the whole file, paste, press **Run**):

1. `drizzle/migrations/0000_create_contact_submissions.sql`
2. `drizzle/migrations/0001_admin_content_and_roles.sql`

Then create the media bucket: **Storage → New bucket**, name it exactly `portfolio-media`, keep it **private** (not public). The policies in the second SQL file already let only admins use it, and `/api/public/media/*` serves files through short-lived signed links.

> Do not edit the migration files. They are written to be run as-is.

## 3. Turn on simple sign-in (no confirmation email needed)

Go to **Authentication → Sign In / Providers → Email** and turn **Confirm email** off, then save.

- With it off, creating a password on `/auth` signs you in immediately.
- Your account (`kasthuripirabakaran@gmail.com`) is automatically granted the `admin` role by the database trigger, because the email is already confirmed at creation.

Also set **Authentication → URL Configuration**:

- **Site URL:** your public site address (e.g. `https://your-site.example`).
- **Redirect URLs:** add `http://localhost:8080/auth`, `http://localhost:8080/reset-password`, and the same two paths on your production domain. These are used by password-reset links.

If you later prefer confirmation emails, re-enable **Confirm email** and add your own SMTP under **Project Settings → Authentication → SMTP Settings** (Resend and Brevo both have free tiers).

## 4. Copy the keys into `.env`

In **Project Settings → API** (or **API Keys**) copy:

- the **Project URL**
- the **publishable** key (`sb_publishable_…`, or the legacy `anon` key)
- the **secret** key (`sb_secret_…`, or the legacy `service_role` key) — server-only, never put it in a `VITE_` variable

Then, in the project folder:

```sh
cp .env.example .env
```

Fill in `.env`:

```env
SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<publishable key>
VITE_SUPABASE_PUBLISHABLE_KEY=<publishable key>
SUPABASE_SERVICE_ROLE_KEY=<secret key>
```

The `VITE_` pair is baked into the browser bundle; the plain pair and the secret key are read on the server (contact form, content loading, media links).

## 5. Start the site and sign in

```sh
npm install
npm run dev
```

1. Open `http://localhost:8080/auth` and choose **Create your password**.
2. Use `kasthuripirabakaran@gmail.com` and a password of at least 8 characters.
3. You should land on `/admin` straight away.

**If sign-in says "Please confirm your email address first":** open **Authentication → Users**, find your user and confirm it (or delete the unconfirmed user and sign up again).

**If `/admin` says "This account can't edit the site":** the account exists but has no admin row. Run this in the SQL Editor:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where lower(email) = 'kasthuripirabakaran@gmail.com'
on conflict (user_id, role) do nothing;
```

## 6. Optional: contact form email alerts (Resend free tier)

Contact messages are **always saved** to the `contact_submissions` table (read them in **Table Editor**). To also get an email for each message:

1. Create a free account at [resend.com](https://resend.com) and an API key.
2. Add to `.env` (and your host's environment settings):

   ```env
   RESEND_API_KEY=re_...
   CONTACT_NOTIFY_TO=kasthuripirabakaran@gmail.com
   CONTACT_FROM_EMAIL=Portfolio Contact <onboarding@resend.dev>
   ```

3. With the default `onboarding@resend.dev` sender, Resend only delivers to the email address of your own Resend account. To send anywhere or use a nicer sender, verify a domain in Resend and change `CONTACT_FROM_EMAIL` to e.g. `Portfolio Contact <hello@yourdomain.com>`.

If `RESEND_API_KEY` is empty, the contact form still works and messages are stored; it just doesn't send an email.

## 7. Publishing on Vercel

`vite.config.ts` builds for Vercel's Build Output API (`nitro: { preset: "vercel" }`, output in `.vercel/output`), and `vercel.json` tells Vercel to run `npm run build` without a preset framework.

1. Push this project to a GitHub repository.
2. In [vercel.com](https://vercel.com), **Add New → Project** and import that repository. Vercel reads `vercel.json` (no framework preset needed; leave build/output settings at their defaults).
3. Before the first deploy (or right after, then redeploy), open **Settings → Environment Variables** and add these for **Production, Preview and Development**:

   | Variable | Value | When it's read |
   | --- | --- | --- |
   | `VITE_SUPABASE_URL` | your project URL | build time |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | your publishable key | build time |
   | `SUPABASE_URL` | your project URL | runtime |
   | `SUPABASE_PUBLISHABLE_KEY` | your publishable key | runtime |
   | `SUPABASE_SERVICE_ROLE_KEY` | your secret key (sensitive) | runtime |
   | `RESEND_API_KEY` | optional, for contact email alerts | runtime |
   | `CONTACT_NOTIFY_TO` | optional, defaults to the owner email | runtime |
   | `CONTACT_FROM_EMAIL` | optional, defaults to `onboarding@resend.dev` | runtime |

   `VITE_*` values are baked into the browser bundle, so if you change them you must redeploy.
4. In your Supabase project → **Authentication → URL Configuration**, set **Site URL** to your Vercel address (e.g. `https://your-project.vercel.app`) and add `https://your-project.vercel.app/auth` and `https://your-project.vercel.app/reset-password` to **Redirect URLs**.
5. Open `https://your-project.vercel.app/auth`, create your password with `kasthuripirabakaran@gmail.com`, and you'll land on `/admin`.

**Important:** Lovable's preview and Lovable's Publish button keep using Lovable Cloud (their own env values), not your Supabase project. Test the admin panel on `http://localhost:8080` with your own `.env`, or on the Vercel address — not on the Lovable preview URL. If you stop using Lovable hosting entirely, you can delete the Lovable Cloud connection/old content; the code here is independent of it.

- Local preview of the production build: `npm run build && npm run preview`.
- Free Supabase projects pause after about a week with no activity; open the dashboard and restore the project if the site ever can't load content.

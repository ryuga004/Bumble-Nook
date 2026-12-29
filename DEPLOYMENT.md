# Deploying Bumble Nook to production

This guide uses **Vercel** for the app and **Supabase** for the PostgreSQL database and file storage. Follow the steps in order. Each step ends with a check.

Throughout, replace:

- `bumblenook.com` with your real domain
- `<ref>` with your Supabase project reference (from the Supabase dashboard URL)
- `<region>` with your Supabase region (for example `eu-central-1`)

---

## 1. Before you start

- [ ] All work is committed: `git status` shows nothing to commit.
- [ ] Locally, these all pass: `npm run lint`, `npm run typecheck`, `npm run build`.
- [ ] You have clicked through the site and the admin locally at least once (login, create a listing with images, publish, view it on the site).
- [ ] You have accounts on GitHub, Vercel and Supabase.

---

## 2. Push the code to GitHub

1. Create an **empty private** repository on GitHub (no README, no .gitignore).
2. In the project folder:

   ```bash
   git remote add origin git@github.com:<you>/bumble-nook.git
   git push -u origin main
   ```

3. Check on GitHub that `.env` is **not** in the repository. Only `.env.example` should be there.

> `stitch_bumble_nook_kids_books/` is not committed and is not used by the app. You can delete it.

---

## 3. Create the Supabase project

1. In Supabase, create a new project. Choose the region closest to your visitors and save the **database password** in your password manager.
2. Wait until the project is ready.

### 3a. Get the two database connection strings

Open **Connect** (top of the project dashboard) and copy:

| Name in this guide | Supabase option | Looks like |
|---|---|---|
| `DATABASE_URL` (used by the app on Vercel) | **Transaction pooler** (port 6543) | `postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres` |
| `MIGRATION_DATABASE_URL` (used from your computer) | **Session pooler** (port 5432) | `postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres` |

Replace `[YOUR-PASSWORD]` with the database password. If the password has special characters, URL-encode them.

### 3b. Create the storage bucket

1. Go to **Storage → New bucket**.
2. Name: `bumble-nook`. **Public bucket: OFF** (the app only serves files through short-lived signed URLs).
3. Go to **Storage → Settings (S3 Connection)**:
   - Turn **S3 connection** on.
   - Copy the **Endpoint** (`https://<ref>.storage.supabase.co/storage/v1/s3`) and the **Region**.
   - Under **S3 Access Keys**, create a new key. Copy the **Access key ID** and **Secret access key** now; the secret is shown only once.

> The S3 keys bypass Supabase row-level security. Never put them in client code or commit them. They only go into Vercel environment variables.

**Check:** the bucket exists and is private, and you have endpoint, region, key ID and secret.

---

## 4. Prepare the production database from your computer

Create a temporary file **`.env.production.local`** in the project folder (it is git-ignored). Fill in real values:

```env
DATABASE_URL=<session pooler URL from 3a>
MIGRATION_DATABASE_URL=<session pooler URL from 3a>
ADMIN_NAME=Rahul
ADMIN_EMAIL=<your admin login email>
ADMIN_PASSWORD=<a long, unique password, at least 12 characters>
```

Then run:

```bash
DOTENV_CONFIG_PATH=.env.production.local npm run db:migrate
DOTENV_CONFIG_PATH=.env.production.local npm run create-admin
```

Expected output: `migrations applied successfully!` and `Created admin <email>`.

Then **delete `.env.production.local`** (`rm .env.production.local`).

> Do **not** run `npm run db:seed` against production. It creates six sample books with placeholder Amazon search links. Create the real books in the admin instead.

**Check:** in Supabase **Table Editor** you see the tables `listing`, `category`, `asset`, `user`, `session`, `account`, `verification`, `rate_limit`, and your user has `role = admin`.

---

## 5. Create the Vercel project

1. In Vercel: **Add New → Project → Import** your GitHub repository.
2. Framework preset: **Next.js** (detected). Leave the build command, output directory and install command as they are.
3. **Settings → General → Node.js Version:** 22.x or 24.x.
4. Before the first deploy, add the environment variables from step 6 (you can click **Deploy** afterwards).

---

## 6. Environment variables on Vercel

**Settings → Environment Variables.** Add each variable for the **Production** environment.

Generate the two secrets on your computer:

```bash
openssl rand -base64 32   # use for BETTER_AUTH_SECRET
openssl rand -base64 32   # use for CRON_SECRET (a different value)
```

| Variable | Value |
|---|---|
| `DATABASE_URL` | **Transaction pooler** URL from 3a (port 6543) |
| `DATABASE_POOL_MAX` | `3` |
| `BETTER_AUTH_SECRET` | first generated secret |
| `BETTER_AUTH_URL` | `https://bumblenook.com` |
| `SITE_URL` | `https://bumblenook.com` |
| `PUBLIC_HOST` | `bumblenook.com` |
| `S3_ENDPOINT` | `https://<ref>.storage.supabase.co/storage/v1/s3` |
| `S3_REGION` | region from 3b |
| `S3_BUCKET` | `bumble-nook` |
| `S3_ACCESS_KEY_ID` | from 3b |
| `S3_SECRET_ACCESS_KEY` | from 3b |
| `S3_FORCE_PATH_STYLE` | `true` |
| `CRON_SECRET` | second generated secret |

Do **not** add `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `MIGRATION_DATABASE_URL` to Vercel. They are only needed on your computer in step 4.

Rules:

- `SITE_URL` and `BETTER_AUTH_URL` must be exactly the same, use `https://`, and have no trailing slash.
- `PUBLIC_HOST` is the domain only, without `https://` and without a path.

---

## 7. Connect the domain

1. **Settings → Domains → Add** `bumblenook.com`.
2. Also add `www.bumblenook.com` and set it to **Redirect to `bumblenook.com`** (308). The app accepts only the host in `PUBLIC_HOST`, so `www` must redirect.
3. Add the DNS records Vercel shows you at your domain registrar. Wait until both domains show **Valid Configuration** and an SSL certificate.
4. **Deployments → … → Redeploy** the latest deployment so it runs with all variables.

**Check:**

- `https://bumblenook.com` shows the home page with no books yet.
- `https://bumblenook.com/robots.txt` contains `Disallow: /admin`.
- `https://bumblenook.com/sitemap.xml` loads.

---

## 8. First login and the upload test (important)

1. Open `https://bumblenook.com/admin` and sign in with the admin from step 4.
2. **Categories:** create your categories, for example `Coloring` (slug `coloring`), `Learning` (`learning`), `Games` (`games`). These slugs get the matching colours on the home page.
3. **Listings → New listing:** fill in the title, age, categories and a buy link, then upload **one image**.

If the upload fails:

- Open the browser developer tools → **Network** and look at the `PUT` request to `…supabase.co/storage/v1/s3/…`.
- If it shows a **CORS** error, Supabase Storage is not accepting direct browser uploads from your domain. This is the one part of the setup that could not be tested locally (local development uses MinIO). Stop here and report the exact error message, so the upload path can be switched (for example to Supabase's signed upload URLs).

4. Upload a sample PDF and, optionally, a video. Click **Save**, then **Publish**.
5. Open **View on site**. The book page should show the images, the buy button and the sample download.

**Check:** the published book appears on `/books`, in another language (for example `/fr/books`), and in `/sitemap.xml`.

---

## 9. Scheduled cleanup

`vercel.json` schedules `/api/cron/storage-cleanup` every day at 03:00 UTC. It removes abandoned uploads and retries file deletions that failed. Vercel sends `CRON_SECRET` automatically.

**Check:** **Settings → Cron Jobs** lists the job. After the first run its log shows a `200` response.

---

## 10. After launch

- **Search engines:** add the site in Google Search Console and submit `https://bumblenook.com/sitemap.xml`.
- **Admin password:** to change it, put the new password in `.env.production.local` (step 4) and run `DOTENV_CONFIG_PATH=.env.production.local npm run create-admin` again, then delete the file.
- **Database changes later:** after changing `src/db/schema.ts`, run `npm run db:generate`, commit the new file in `drizzle/`, run step 4's `db:migrate` against production, then push.
- **Backups:** Supabase makes daily backups on paid plans. On the free plan, export the database regularly.

---

## Known limitations

- **Preview deployments** (`*.vercel.app`) load the public pages, but admin login only works on the production domain, because `BETTER_AUTH_URL` and `SITE_URL` point there.
- **Placeholder icons:** replace the "B" icons in `public/icons/` with the bee logo (`npm run icons` regenerates the placeholders).
- **Translations** were machine-written. Have native speakers review them, especially Latin and Hindi.
- **Content from the database** (book titles, descriptions, category names) is not translated.
- The **About page copy** comes from the design. Check its claims before launch.

---

## Quick troubleshooting

| Symptom | Likely cause |
|---|---|
| Every page says `Unknown host` | `PUBLIC_HOST` does not match the domain, or `www` is not redirecting |
| Admin login does nothing or returns 403 | `SITE_URL` / `BETTER_AUTH_URL` are not exactly `https://bumblenook.com` |
| `prepared statement` errors or too many connections | `DATABASE_URL` is not the transaction pooler (port 6543) |
| Images do not load | wrong `S3_*` values, or the bucket name does not match `S3_BUCKET` |
| Upload fails with CORS | see step 8 |
| Cron returns 401 | `CRON_SECRET` missing on Vercel; redeploy after adding it |

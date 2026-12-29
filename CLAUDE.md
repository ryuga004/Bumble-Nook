@AGENTS.md

# Bumble Nook

Website that shows our children's books and sends buyers to marketplaces (Amazon and others). One Next.js app, no separate backend.

## Stack

- Next.js 16 (App Router, TypeScript, `src/proxy.ts` instead of middleware). `cacheComponents` is off; database pages render dynamically.
- Tailwind CSS v4 and shadcn/ui (admin uses plain default shadcn).
- PostgreSQL + Drizzle ORM (`postgres` driver). Migrations live in `drizzle/` and are committed.
- Better Auth: email and password only, public sign-up disabled. Admins are created with `npm run create-admin`.
- S3-compatible storage through `@aws-sdk/client-s3`: MinIO locally, Supabase Storage in production, switched only by `S3_*` env vars. One private bucket; every file is served through a presigned URL.
- next-intl for the public site (`src/i18n`, `messages/*.json`, `localePrefix: "as-needed"`, default `en`; locales en, es, fr, de, it, pt, nl, la, ja, zh, ko, hi). Every messages file must have the same keys as `en.json`. Admin is English only.
- Redux Toolkit + RTK Query for client-side API calls (`src/store`). Separate stores for public and admin.
- zod for all server-side input validation (`src/lib/validation.ts`).

Check the current official docs (or `node_modules/next/dist/docs`) before using a library API.

## Structure

- One domain. Public site at `/` (localized by next-intl), admin at `/admin` (English only). `src/proxy.ts`:
  - rejects any `Host` that is not `PUBLIC_HOST` (or the Vercel deployment URL) with 400;
  - `/admin*`, `/api/admin/*`, `/api/auth/*` get `X-Robots-Tag: noindex` and `Cache-Control: private, no-store`;
  - other `/api/*` and files pass through; everything else goes through next-intl.
- `src/app/(public)/[locale]/…` public pages (own root layout, `src/styles/public.css`).
- `src/app/(admin)/admin/…` admin pages at `/admin/...` (own root layout, `src/styles/admin.css`); protected pages live in the `(protected)` group.
- `src/app/api/public/*` public read API (published listings only), `src/app/api/admin/*` admin API, `src/app/api/media/[id]` stable media URL that redirects to a fresh presigned URL, `src/app/api/auth/*` Better Auth, `src/app/api/cron/storage-cleanup` daily cleanup (Vercel cron, `CRON_SECRET`).
- `src/server/*` services and HTTP helpers (server-only). `src/lib/api-types.ts` DTOs shared with the client.
- `scripts/` create-admin, seed, storage cleanup, icon generation.

## Data

`listing` (type: book/printable/digital/physical/bundle; status: draft/published/archived; `age_min_months`/`age_max_months`; `published_at`, `archived_at`), `category` (rows, not an enum), `listing_category`, `listing_link` (label + https URL, any marketplace), `asset` (one row per stored object; role image/video/sample_pdf/download; status pending/ready/delete_pending; images ordered by `position`, position 0 is the cover). Better Auth tables: `user` (+ `role`, `disabled`), `session`, `account`, `verification`, `rate_limit` (rate limits are stored in the database). No extra indexes beyond primary keys and unique constraints.

## Rules

- Check the admin on the server for every admin page, route handler and action (`requireAdmin()` for pages, `adminRoute()` for API routes). Never rely on the proxy for security. An admin is a valid session + `role = 'admin'` + `disabled = false`.
- Mutating admin API requests must come from the site origin (`adminRoute` checks `Origin` against `SITE_URL`).
- Cookies are host-only (no cross-subdomain cookies). `trustedOrigins` contains only `BETTER_AUTH_URL` (same as `SITE_URL`).
- The DB client uses `prepare: false` and a small pool (`DATABASE_POOL_MAX`) so it works behind the Supabase transaction pooler. Migrations use `MIGRATION_DATABASE_URL` when set.
- Validate all input on the server with zod. Links must be https URLs.
- Uploads: browser PUTs directly to storage with a presigned URL (type + length signed, 5 min). Server confirms with HeadObject (size + type) and magic bytes before marking the asset `ready`. Limits: images jpeg/png/webp ≤ 5 MB, video mp4/webm ≤ 100 MB, PDF ≤ 10 MB.
- Database and storage deletes are not one atomic operation: mark assets `delete_pending` in the transaction, delete objects afterwards, and let `npm run storage:cleanup` retry failures and remove abandoned uploads.
- Public API and pages show published listings only.
- Never commit secrets. Only `.env.example` is committed.
- No code comments. Keep it lean: no payments, customer accounts or marketplace features yet.
- PWA: manifest and icons only; no service worker yet.

# Bumble Nook

Children's book catalogue with an admin on `admin.<domain>`. Next.js 16, PostgreSQL + Drizzle, Better Auth, S3-compatible storage, next-intl, RTK Query.

## Requirements

- Node.js 20.9+ (tested with 24)
- Docker with Compose

## Run locally

```bash
npm install
cp .env.example .env
```

Edit `.env`: set `BETTER_AUTH_SECRET` (`openssl rand -base64 32`) and `ADMIN_EMAIL` / `ADMIN_PASSWORD` (12+ characters).

```bash
npm run services:up      # Postgres on 5433, MinIO on 9010 (console 9011), bucket created automatically
npm run db:migrate       # apply migrations
npm run create-admin     # create or update the admin from ADMIN_* env vars
npm run db:seed          # 3 categories and 3 sample published books
npm run dev
```

- Public site: http://localhost:3000 (Spanish: http://localhost:3000/es)
- Admin: http://admin.localhost:3000
- MinIO console: http://localhost:9011

## Scripts

| Script | Purpose |
|---|---|
| `dev`, `build`, `start` | Next.js |
| `lint`, `typecheck` | ESLint, route type generation + `tsc` |
| `db:generate` | create a migration after changing `src/db/schema.ts` |
| `db:migrate` | apply migrations |
| `db:seed` | sample data (idempotent) |
| `create-admin` | create or reset the admin |
| `storage:cleanup` | delete abandoned uploads and retry failed file deletions (run on a schedule in production) |
| `icons` | regenerate placeholder PWA icons |
| `services:up`, `services:down` | Docker services |

## API

Public (published listings only):

- `GET /api/public/home`, `GET /api/public/categories`
- `GET /api/public/listings?type=&category=&page=&limit=`
- `GET /api/public/listings/:slug`
- `GET /api/media/:id[?download=1]` redirects to a short-lived presigned URL

Admin (admin host, active admin session, same-origin for writes):

- `GET /api/admin/me`
- `GET|POST /api/admin/listings`, `GET|PUT|DELETE /api/admin/listings/:id`, `PUT /api/admin/listings/:id/status`
- `GET|POST /api/admin/categories`, `PUT|DELETE /api/admin/categories/:id`
- `POST /api/admin/uploads`, `POST /api/admin/uploads/:id/confirm`, `DELETE /api/admin/uploads/:id`
- Auth: `/api/auth/*` (Better Auth; sign-up disabled)

Client hooks are in `src/store/public-api.ts` and `src/store/admin-api.ts`; `src/store/upload-file.ts` runs the full upload flow.

## Production

Set the same variables in the host's environment. For Supabase Storage: `S3_ENDPOINT=https://<project_ref>.storage.supabase.co/storage/v1/s3`, `S3_REGION` = project region, S3 access keys from Storage settings, `S3_FORCE_PATH_STYLE=true`, and a private bucket. `SITE_URL`, `PUBLIC_HOST`, `ADMIN_HOST` and `BETTER_AUTH_URL` must match the real domains (https).

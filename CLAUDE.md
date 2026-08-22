@AGENTS.md

# Homeschool — project guide

AI-powered homeschooling management system. Full architecture and the phased
build roadmap live in [BUILD_PLAN.md](./BUILD_PLAN.md) — read that first for
the "why." This file covers conventions and setup for whoever (human or
Claude) is writing code here.

## Stack & key decisions

- **Framework:** Next.js 16 (App Router, TypeScript, `src/` dir), deployed to
  DigitalOcean App Platform from `main` (`.do/app.yaml`).
- **Styling:** Tailwind CSS v4.
- **Package manager:** npm — stick to `npm`, don't introduce pnpm/yarn
  lockfiles.
- **Database:** DigitalOcean Managed Postgres in production, Docker Postgres
  locally (`docker-compose.yml`).
- **ORM:** Prisma 7. Note Prisma 7 broke from earlier versions:
  `datasource.url` no longer lives in `schema.prisma` (set it in
  `prisma.config.ts` / `DATABASE_URL` instead), and `PrismaClient` requires a
  driver adapter (`@prisma/adapter-pg`) — see `src/lib/prisma.ts`. Don't
  revert to the old `new PrismaClient()` no-args pattern from tutorials/training
  data.
- **Auth:** Hand-rolled, DB-backed sessions — not NextAuth/Auth.js. Chosen
  because the child-PIN profile switch (parent login → pick child → PIN)
  doesn't map cleanly onto standard auth libraries built around a single
  login identity. See `src/lib/auth.ts`:
  - `Session.token` (not `id`) is the random, high-entropy cookie value.
  - A session starts parent-scoped (`childId` null) and is narrowed to a
    child after PIN verification.
  - Cookies can only be mutated in Server Actions / Route Handlers, never
    during a page render — this is why device auto-login lives in
    `src/app/api/auto-login/route.ts` instead of directly in `app/page.tsx`.
- **Passwords/PINs:** `bcryptjs` (pure JS, no native build step needed on
  Windows dev machines without build tools installed).

## Access model (Phase 1)

- Parent account = email/password, one row per family in `Parent`.
- Each `Child` belongs to a `Parent` and has its own PIN.
- `Parent.requireLoginBeforePicker` is the admin toggle from BUILD_PLAN.md.
  When `false`, a device that has previously logged in as that parent
  (remembered via the long-lived, non-sensitive `hs_device_parent` cookie)
  skips straight to the child picker without re-entering the password —
  children still need their PIN. This is a trust-the-shared-tablet model;
  revisit if the "device" concept needs to be explicit/manageable by the
  parent (e.g. a settings page listing/revoking remembered devices) rather
  than implicit.

## Local development

```bash
docker compose up -d      # start local Postgres (Docker Desktop must be running)
npm install
npm run db:push           # sync Prisma schema to the local DB (no migration history)
npm run dev
```

Once the schema stabilizes, switch from `db:push` to `db:migrate` (Prisma
Migrate) so migration files exist to commit and to run via
`prisma migrate deploy` in the DO pre-deploy job (`.do/app.yaml`) — `db:push`
is fine for early, fast-moving schema iteration but doesn't produce
migration files.

`.env.example` documents required env vars; copy it to `.env` (gitignored)
for local dev.

## Conventions

- Server Actions live in `src/lib/actions.ts` (`"use server"` at the top of
  the file, not per-function) and return `ActionState` (`{ error? }`) for use
  with `useActionState`.
- Auth/session primitives live in `src/lib/auth.ts`, marked `server-only`.
- No form-validation library (zod, etc.) yet — Phase 1 forms use plain
  manual checks. Introduce one if/when validation rules get more complex
  than a few `if` statements per action.

## Phase status

Currently mid **Phase 1: Foundation** (see BUILD_PLAN.md) — repo scaffold,
Postgres schema, parent auth + child PIN system, PWA shell, and DO deploy
config are in place. Not yet done: Docker Postgres has not been verified
end-to-end in this environment (Docker Desktop wasn't running), so no
Prisma migration has been generated/committed yet — run `npm run db:migrate`
once the local DB is up to produce the first migration.

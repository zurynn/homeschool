@AGENTS.md

# Zurynn — project guide

AI-powered homeschooling management system, branded **Zurynn**. Full
architecture and the phased build roadmap live in
[BUILD_PLAN.md](./BUILD_PLAN.md) — read that first for the "why." This file
covers conventions and setup for whoever (human or Claude) is writing code
here.

## Design system

**Read [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) before writing any
styling or component code.** Zurynn has two registers sharing one token
spine: **Zurynn Home** (parent-facing — Fraunces/Public Sans, muted
ink/paper/slate) and **Zurynn World** (kid-facing — Fredoka/Nunito, bright
sun/cream). Check the audience before styling a screen: parent-facing →
Home, child-facing → World. The `design-reference/zurynn-*.html` files are
static layout/spacing references — don't copy their raw markup, they
predate the Next.js/Tailwind implementation. Tokens live in
`src/styles/tokens.css` (imported by `globals.css`, exposed as Tailwind
utilities like `bg-ink`, `font-display`, `rounded-pill` via `@theme
inline`).

**Imagery (design doc §5):** real subject photos live in
`public/images/subjects/` (also mirrored in `design-reference/images/` so
the reference HTML stays viewable standalone — the design doc's own
instructions say to move rather than duplicate, but keeping the reference
self-contained was worth the ~700KB). Every subject that has a real photo
gets a `photo-card` (full-bleed photo, Ink→subject-color duotone wash at
`mix-blend-mode: multiply` ~28% opacity, caption strip). A subject with no
photo yet gets an `illus-card` (inline SVG, same card shape/caption, small
"Illustrated" badge) instead — never stock photography, never base64. Built
as `src/components/SubjectPhoto.tsx` (`SubjectPhoto` = `photo-card`,
`SubjectPhotoAccent` = the small circular variant used lower on the landing
page) — the `illus-card` fallback isn't built yet since every subject in
use today already has a real photo; add it when one doesn't.

Of the 10 photos in `public/images/subjects/`, only 5 are wired up (on the
`/` landing page, `src/app/page.tsx`) today: harvest, active-living,
counting-sort, reading-storycard, writing-coloring — all 640×853, matching
the `photo-card` 3:4 spec. The other 5 —
`science-nature-wildlife.jpg` (640×853) and four 260×260 square accent
shots (`science-nature-fieldtrip`, `science-nature-observation`,
`math-counting-excavation`, `language-writing-outing`) — aren't referenced
in any current reference file. They're not dead files to clean up: per the
design handoff, the "Who's Playing" picker and parent dashboard screens
don't have a reference file yet, and these are presumed pre-staged for
whichever of those ends up using them. Don't wire them into a component
until a reference file or explicit instruction says what they're for —
and note the 4 square ones don't fit the 3:4 `photo-card` aspect ratio, so
whatever consumes them likely needs a different card treatment.

## Curriculum (Phase 3)

Schema lives in `prisma/schema.prisma` (`Subject`, `CurriculumExpectation`,
`ChildCurriculumOverride`, `CustomSubject`, `Resource`), seeded via
`prisma/seed.ts` / `npm run db:seed`. See BUILD_PLAN.md's "Curriculum"
section for the product-level why; the key architectural rule this
implements: **`CurriculumExpectation` rows (the shared Ontario library) are
never mutated by a parent's per-child changes.** A child's actual working
curriculum is always base library + that child's `ChildCurriculumOverride`
rows (`SKIP` / `REPLACE` / `ADD`), computed at read time in
`src/app/children/[id]/curriculum/page.tsx` — don't add a code path that
writes to `CurriculumExpectation` from a per-child action.

`CustomSubject` (skills-based, non-Ontario — cooking, music, etc.) is
deliberately lightweight: name/description/resources only, no worksheet or
grading structure, and belongs to the `Parent` with an optional many-to-many
to specific `Child` rows (empty = visible to all of that parent's kids).

`Resource` (video links / lesson-plan text) attaches to either a
`CurriculumExpectation` or a `CustomSubject`; `addedByParentId` null means
admin-curated (Phase 4's default layer), set means a parent added it
themselves — the two coexist, parent additions don't replace admin curation.
AI-generated lesson plans are explicitly out of scope here — deferred to
Phase 8; this phase only has the manual add/link UI. **No resource-adding UI
has been built yet** — `Resource` exists in the schema but there's no
server action or form for it yet, only for expectations/overrides/subjects.

## PWA service worker — dev vs prod

`src/components/ServiceWorkerRegistration.tsx` only registers `public/sw.js`
when `NODE_ENV === "production"`. This isn't optional polish: Turbopack's
dev server reuses the same chunk filename across recompiles (unlike
production's content-hashed output), so a cache-first service worker in dev
serves the *first* version of a CSS/JS chunk it ever saw, forever — even
across full `next dev` restarts and `rm -rf .next`, since the browser-side
Cache Storage survives all of that. This exact bug cost real debugging time
(styling changes appearing to silently not apply). If you ever see stale
styles/behavior in dev that a hard refresh doesn't fix, check
`await navigator.serviceWorker.getRegistrations()` and `caches.keys()` in
devtools before assuming the code is wrong.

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

## Routes

- `/` — public marketing landing page (`src/app/page.tsx`, matches
  `design-reference/zurynn-landing-page.html`). Always renders for everyone;
  the nav CTA swaps to "Go to Zurynn" (→ `/home` or `/kid`) instead of
  "Log in" / "Get started" when a session exists, but it never redirects
  away — this is a public page, not an auth gate.
- `/home` — the authenticated "Who's learning today?" child picker (what
  used to live at `/`). All post-auth redirects (login, signup, add child,
  device auto-login) land here now, not on `/`.
- `/login`, `/signup`, `/children/new`, `/kid` — unchanged.
- `/children/[id]/curriculum` — a child's Ontario expectations for their
  grade plus their overrides (skip/replace/add). Linked from each child card
  on `/home`.
- `/subjects` — the signed-in parent's custom (non-Ontario) subjects list +
  create form. Linked from `/home`.

## Phase status

**Phase 1 (Foundation)** and the Zurynn Home/World visual design system are
complete and verified end-to-end locally.

**Phase 2 (Child & grade registration)** was effectively delivered inside
Phase 1's build (signup, add-child with grade + PIN) — not yet built:
editing a child's grade, resetting a PIN, or removing a profile.

**Phase 3 (Curriculum) is in progress.** Done: schema + seed data (7
subjects, Mathematics/Language expectations for grades 1 and 3 only — a
representative subset, not the full Ontario library), the full per-child
overlay (skip/restore, replace/edit/revert, add/remove custom expectations)
on `/children/[id]/curriculum`, custom non-Ontario subjects on `/subjects`,
and the `Resource` (video/lesson-plan) add/remove UI on both pages —
`AddResourceForm`/`ResourceList` are shared between an expectation row and a
custom subject, ownership-checked so only the parent who added a resource
can remove it (admin-curated ones, `addedByParentId` null, never match a
real session and can't be removed by parents). Not yet built: the custom
curriculum upload/parse flow (parent uploads a PDF/DOC, Claude parses it
into `CurriculumExpectation` rows) — this needs file storage (DO Spaces)
and a Claude API integration, deliberately left for its own focused pass
rather than folded into this one.

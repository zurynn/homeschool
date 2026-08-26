@AGENTS.md

# Zurynn Homeschooler — project guide

AI-powered homeschooling management system, branded **Zurynn Homeschooler**
(nav wordmark/short form: **Zurynn**). Full architecture and the phased
build roadmap live in [BUILD_PLAN.md](./BUILD_PLAN.md) — read that first for
the "why." This file covers conventions and setup for whoever (human or
Claude) is writing code here.

## Design system

**Read [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) before writing any
styling or component code.** Zurynn is **one unified design system** —
Quicksand (headlines) / Inter (body), a Material-Design-3-style token set
(primary/secondary/tertiary + surface-container tones, `outline`/
`outline-variant`, `error`, `brand-green`/`brand-red`, `accent-purple`/
`accent-yellow`), an 8px spacing scale, and a 5-tier radius scale
(`radius-sm/md/lg/xl/pill`). There is no separate parent/kid register
anymore — the same tokens and components serve every screen, parent-facing
or child-facing. Tokens live in `src/styles/tokens.css` (raw values,
imported by `globals.css`), exposed as Tailwind utilities like
`bg-primary`, `text-on-surface-variant`, `rounded-xl`, `shadow-card`,
`font-display` via `@theme inline`.

**Imagery:** real subject photos live in `public/images/subjects/`. Every
subject that has a real photo gets a `photo-card` (full-bleed photo, a
subject-color duotone wash at `mix-blend-mode: multiply` ~28% opacity,
caption strip). A subject with no photo yet gets an `illus-card` (inline
SVG, same card shape/caption, small "Illustrated" badge) instead — never
stock photography, never base64. Built as `src/components/SubjectPhoto.tsx`
(`SubjectPhoto` = `photo-card`, `SubjectPhotoAccent` = the small circular
variant used lower on the landing page) — the `illus-card` fallback isn't
built yet since every subject in use today already has a real photo; add it
when one doesn't.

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
`src/app/children/[id]/curriculum/[subject]/page.tsx` — don't add a code
path that writes to `CurriculumExpectation` from a per-child action.

`CustomSubject` (skills-based, non-Ontario — cooking, music, etc.) is
deliberately lightweight: name/description/resources only, no worksheet or
grading structure, and belongs to the `Parent` with an optional many-to-many
to specific `Child` rows (empty = visible to all of that parent's kids).

`Resource` (video links / lesson-plan text) attaches to either a
`CurriculumExpectation` or a `CustomSubject`; `addedByParentId` null means
admin-curated (Phase 4's default layer), set means a parent added it
themselves — the two coexist, parent additions don't replace admin curation.
AI-generated lesson plans are explicitly out of scope here — deferred to
Phase 9. **The parent-facing add/remove UI is built** (`AddResourceForm.tsx`,
`ResourceList.tsx`, ownership-checked so only the adding parent can remove
their own). Admin-curated resources (`addedByParentId: null`) still only get
added via `prisma/seed.ts` or Prisma Studio, not through any UI — there's no
notion of "admin" anywhere in the app yet. A real admin-gated UI for this,
extended to worksheets/lesson plans, is scoped as Phase 6.

**The `/children/[id]/curriculum` UI has cosmetic-only placeholder
elements that are not real data.** `ExpectationCard.tsx`'s status badges
(Skipped is real; "Completed"/"Next Up"/"In Progress" are not — see
`placeholderStatus()`'s comment) and the "Start"/"Review" button, plus the
sidebar's "Resume Lesson" button in `layout.tsx`, exist purely so the page
matches an approved design mockup ahead of Phase 5 (lesson content) and
Phase 7 (progress tracking) actually being built. None of it is persisted
or wired to anything — the buttons have no `href`/`onClick` on purpose.
**When Phase 5/7 land, replace these, don't build alongside them** — the
whole point of keeping them unwired was to avoid two competing "is this
lesson done" signals later.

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
- **Styling:** Tailwind CSS v4. **Icons:** `lucide-react` — the only icon
  library in the app, introduced for the curriculum sidebar/cards; every
  earlier screen is text/color-only by design, so reach for lucide rather
  than hand-rolling inline SVGs when a new screen needs icons.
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

- `/` — public marketing landing page (`src/app/page.tsx`). Always renders
  for everyone; the nav CTA swaps to "Go to Zurynn" (→ `/home` or `/kid`)
  instead of "Log in" / "Get started" when a session exists, but it never
  redirects away — this is a public page, not an auth gate.
- `/home` — the authenticated "Who's learning today?" child picker (what
  used to live at `/`). All post-auth redirects (login, signup, add child,
  device auto-login) land here now, not on `/`.
- `/settings` — parent-only settings page (currently just the
  `requireLoginBeforePicker` toggle, moved off `/home`). Linked from the
  gear icon on `/home`'s child-picker card and from the curriculum sidebar.
- `/login`, `/signup`, `/children/new`, `/kid` — unchanged.
- `/children/[id]/curriculum` — sidebar-shell layout
  (`src/app/children/[id]/curriculum/layout.tsx`) + a "Dashboard" overview
  page listing subjects with real expectation counts. Linked from each
  child card on `/home`.
- `/children/[id]/curriculum/[subject]` — one subject's expectations as a
  card grid (`ExpectationCard`), looked up by `Subject.slug`. This is
  where Skip/Replace/Resources/add-custom-expectation actually live now —
  the Dashboard page above is just a subject picker.
- `/subjects` — the signed-in parent's custom (non-Ontario) subjects list +
  create form. Linked from `/home`.
- `/curriculum/uploads` — upload a curriculum PDF for Claude to parse into
  the shared library, plus a list of past uploads with status. Linked from
  `/home`.

## Phase status

**Phase 1 (Foundation)** and the Zurynn Homeschooler visual design system
(re-themed from an earlier two-register Zurynn Home/World system to today's
single unified system, see "Design system" above) are complete and verified
end-to-end locally.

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
real session and can't be removed by parents), and the custom curriculum
upload/parse flow on `/curriculum/uploads`.

**Curriculum upload/parse:** parent uploads a PDF (DOC/DOCX not supported —
Claude's document content block ingests PDF natively, DOCX would need a
separate conversion step, deliberately scoped out; the form rejects
non-PDF with a clear error). The `uploadCurriculumDocument` server action
(`src/lib/curriculum-upload-actions.ts`) runs synchronously in one request:
upload to DigitalOcean Spaces (`src/lib/spaces.ts`) → Claude parses the PDF
via a forced tool call for structured JSON output (`src/lib/curriculum-parser.ts`,
`parseCurriculumPdf`) → each returned expectation is created (not upserted —
see below) on the shared library, tagged `uploadedByParentId` +
`sourceLabel`. A `CurriculumUpload` row tracks status
(PENDING/PROCESSING/COMPLETE/FAILED) and `expectationsCreated`, shown on
`/curriculum/uploads`.

Two things worth knowing if you touch this:
- **No background job queue exists in this app.** The whole
  upload-parse-write pipeline blocks the HTTP request. Fine for this
  phase's scope; revisit if documents get large/slow enough to matter.
- **Code collisions are skipped, not overwritten.** The
  `@@unique([subjectId, grade, code])` constraint means if a parsed
  expectation's (subject, grade, code) already exists, it's silently
  skipped (counted, not created) rather than upserted over existing data —
  upserting would risk a completely different uploaded document quietly
  clobbering another source's content that happens to reuse the same code
  scheme. The skip count surfaces to the parent via `CurriculumUpload.errorMessage`
  (doubles as an informational note on success, not just failure — no
  separate field for that yet).
- **Not tested end-to-end.** No live `ANTHROPIC_API_KEY` or `DO_SPACES_*`
  credentials exist in this dev environment. What *is* verified: compiles,
  the page renders, the PDF-only client-side rejection works, and the
  Spaces-not-configured failure path fails cleanly (clear user-facing
  error, full error logged server-side via `console.error`, no orphan
  `CurriculumUpload` row since the failure happens before that row is
  created). The actual Claude parsing call has never run.

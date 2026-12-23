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

`Resource` (video links / lesson-plan text / reference images) attaches to
either a `CurriculumExpectation` or a `CustomSubject`; `addedByParentId`
null means admin-curated, set means a parent added it themselves — the two
coexist, parent additions don't replace admin curation. AI-generated
lesson plans are explicitly out of scope here — deferred to Phase 9. Both
the parent-facing (`AddResourceForm.tsx`/`ResourceList.tsx`) and
admin-facing (`/admin/resources/[subject]`) add/remove UI are built.

**Three resource types**: `VIDEO`, `LESSON_PLAN`, `IMAGE`. `IMAGE` reuses
existing `Resource` fields rather than adding columns — `url` holds the
uploaded image's URL, `description` (previously unused) holds the caption.
Images upload to DigitalOcean Spaces via `uploadResourceImage` in
`src/lib/spaces.ts` — deliberately `ACL: "public-read"`, unlike
`uploadCurriculumFile`'s `"private"`, since these need to render inline in
an `<img>` for anyone, not just an authenticated parent opening a PDF.
Validation (file type/size) lives in `src/lib/resource-image.ts`, shared
by both `addResource` and `addAdminResource` so the two near-duplicate
actions don't each reimplement it.

**`VIDEO` resources embed inline everywhere they render** — parent pages,
admin pages, and `/kid` — instead of opening YouTube in a new tab.
`src/lib/youtube.ts`'s `extractYouTubeId` recognizes the common YouTube URL
shapes; when it resolves, `src/components/YouTubeEmbed.tsx` renders a
`youtube-nocookie.com` iframe (privacy-enhanced mode — no tracking cookies
until played). Non-YouTube URLs fall back to the original plain external
link — not every video host allows iframe embedding, so this fallback is
load-bearing, not decorative. `src/components/ChildResourceCard.tsx`
centralizes this three-type rendering for the `/kid/*` pages, which used
to duplicate the same JSX independently. `src/components/VideoCarousel.tsx`
(the kid topic detail page and the Custom Subject page) applies the same
fallback per-slide — a non-YouTube video still gets a slide with a plain
link, never silently dropped from the carousel.

**`WorkedExample`** (one question + step-by-step solution per
`CurriculumExpectation`) is a hybrid, same `addedByParentId` coexistence
pattern as `Resource`: `null` is the Claude-generated canonical default
(`src/lib/worked-example-generator.ts`, generated once via an explicit
"Generate example" button on the kid topic detail page — not
auto-generated as a side effect of rendering — and cached from then on,
since it's shared/reused rather than personalized like `Worksheet`), a
set value is a parent's own addition via the `ExpectationCard.tsx`
disclosure. Unlike `Worksheet`, there is no grading and no per-child
scoping — every family sees the same canonical example plus any parent
additions on that expectation.

**The `/children/[id]/curriculum` UI's status badges and buttons are real,
not placeholders (Phase 5 replaced the earlier cosmetic-only versions).**
`ExpectationCard.tsx` takes a `worksheetStatus` prop computed by the caller
from the child's latest `Worksheet` row per expectation — "Not Started" /
"In Progress" / "Completed · N/total" all reflect real state, and the
button links to `/worksheets/[id]` (parent read-only view) instead of doing
nothing. Same for the curriculum sidebar's "Resume Lesson" in `layout.tsx`
— it's a real link to the child's in-progress (`READY`) worksheet, or
omitted entirely if there isn't one. See "Teaching examples & worksheets
(Phase 5)" below for how worksheets themselves work.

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
- `Parent.requireLoginBeforePicker` is a device-remember toggle, unrelated
  to admin access. When `false`, a device that has previously logged in
  as that parent (remembered via the long-lived, non-sensitive
  `hs_device_parent` cookie) skips straight to the child picker without
  re-entering the password — children still need their PIN. This is a
  trust-the-shared-tablet model; revisit if the "device" concept needs to
  be explicit/manageable by the parent (e.g. a settings page
  listing/revoking remembered devices) rather than implicit.
- `Parent.status` (`ACTIVE`/`DISABLED`) — an admin-suspended parent.
  `getSession()` treats a `DISABLED` parent as signed out immediately
  (not just at next login), and `loginParent` rejects a disabled
  account's correct password with a clear error.

## Identity model: Parent, Child, Admin (Phase 6 + admin identity rework)

Three access levels, but **Admin is a fully separate identity from Parent**
— not a role/flag on a family account. This replaced an earlier
`Parent.role: "ADMIN"` flag design once real growth (more parents, not
just the household) made "an admin is secretly also a parent row" feel
wrong to keep building on.

- **Admin** — its own `Admin` model, own `AdminSession`/`hs_admin_session`
  cookie (separate from the parent session cookie, so both can be logged
  in simultaneously in the same browser without colliding). Signs in at
  `/admin/login`, not `/login`. Curates the shared curriculum library
  (`Resource` rows with `addedByParentId: null`) via `/admin/resources`
  and manages parent accounts (suspend/reactivate via `Parent.status`) via
  `/admin/accounts`. No self-serve way to become an admin by design — the
  only way to create one is `npx tsx prisma/create-admin.ts <email>
  <password>` (upserts by email, so it also works to reset a lost admin
  password without going through the reset-email flow).
- **Parent** — `Parent`/`Session`/`hs_session` cookie. Manages their own
  family: children, curriculum overrides, their own resources
  (`addedByParentId` set to their own id).
- **Kid** — not a `Parent` at all. A session narrowed to a `Child`
  (`session.childId` set) — the same mechanism every route has always
  checked (`if (!session || session.childId) redirect(...)` for
  parent-only routes, the inverse for child-only ones like `/kid` and
  `startWorksheet`/`retryWorksheet`/`submitWorksheet`).

`src/lib/admin-actions.ts`'s `requireAdminSession()` (now a thin wrapper
around `getAdminSession()`) is the admin equivalent of
`curriculum-actions.ts`'s `requireOwnedChild` (parent-owned) and
`worksheet-actions.ts`'s `requireOwningChildSession` (child-owned) — same
locally-scoped-helper convention, just for the third ownership shape.

**Routing note**: `/admin/login`, `/admin/forgot-password`, and
`/admin/reset-password` live directly under `src/app/admin/`, while every
authenticated admin route (`/admin`, `/admin/resources`, `/admin/accounts`)
lives inside a `src/app/admin/(dashboard)/` route group with its own
`layout.tsx` doing the `getAdminSession()` gate. This split is load-bearing,
not stylistic — a single `admin/layout.tsx` gating all of `/admin/*`
(the old Phase 6 structure) would redirect `/admin/login` to itself,
an infinite loop, since the login page is nested under the same layout
that requires being logged in.

### Password reset (parent + admin)

`src/lib/password-reset.ts` — one `PasswordResetToken` model shared by
both identity types (exactly one of `parentId`/`adminId` set, the same
"one of two owner FKs" idiom `Resource` uses for
`curriculumExpectationId`/`customSubjectId`). High-entropy token, 1 hour
expiry, single-use (`usedAt` set on redemption). `requestParentPasswordReset`/
`requestAdminPasswordReset` always return the same generic success message
whether or not the email matched an account, to avoid leaking which emails
have accounts — and swallow email-send failures (try/catch around
`sendPasswordResetEmail`, same "don't throw into the page" convention as
`worksheet-actions.ts`) so a misconfigured `RESEND_API_KEY` or a provider
outage degrades to a silent server-side log, not a crashed page.

`src/lib/mailer.ts` wraps the `resend` SDK — deliberately constructs the
`Resend` client lazily inside the send function, not at module scope,
since the constructor throws immediately if `RESEND_API_KEY` is unset,
which would otherwise crash every route that imports the module (even
ones that never send email) whenever the key isn't configured yet.
`RESEND_API_KEY`/`RESEND_FROM_EMAIL` in `.env.example`; the Resend sandbox
sender (`onboarding@resend.dev`) works for local testing without a
verified domain.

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
- `/login`, `/signup`, `/children/new` — unchanged.
- `/kid`, `/kid/[subject]`, `/kid/[subject]/[topicId]`, `/kid/custom/[id]` —
  child-only, gated once in `src/app/kid/layout.tsx` (persistent
  collapsible sidebar, `KidSidebarNav`, listing every Ontario subject with
  content plus every visible `CustomSubject`, icons from
  `src/lib/subject-icons.ts`). `/kid/[subject]` is a full-width topic-card
  grid (picture from the topic's first `IMAGE` resource, else a
  subject-icon tile); clicking a card goes to `/kid/[subject]/[topicId]`,
  which has the video carousel (`VideoCarousel` — YouTube embeds via
  `extractYouTubeId`, non-YouTube URLs fall back to a link, never silently
  dropped), non-video resources, the Worked Example section (see below),
  and the Start/Continue/Review worksheet CTA (moved here from the old
  flat `/kid/[subject]` list). `/kid/custom/[id]` gets the same
  carousel-plus-cards treatment minus worked example/worksheet — a
  `CustomSubject` has no topics to drill into.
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
- `/admin`, `/admin/resources`, `/admin/resources/[subject]` — admin-only
  (see "Role model" above), gated once in `src/app/admin/layout.tsx` and
  re-checked per page. Subject picker → every expectation for that subject
  across all grades (unlike parent/kid views, which scope to one child's
  grade) → `ResourceList`/`AddResourceForm` in admin mode
  (`isAdmin`/`asAdmin` props) to curate `addedByParentId: null` resources.
  Linked from `/home`'s nav, shown only when `parent.role === "ADMIN"`.

## Phase status

**Phase 1 (Foundation)** and the Zurynn Homeschooler visual design system
(re-themed from an earlier two-register Zurynn Home/World system to today's
single unified system, see "Design system" above) are complete and verified
end-to-end locally.

**Phase 2 (Child & grade registration)** was effectively delivered inside
Phase 1's build (signup, add-child with grade + PIN) — not yet built:
editing a child's grade, resetting a PIN, or removing a profile.

**Phase 3 (Curriculum) is done.** Schema + seed data (7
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
- **Verified end-to-end** with real `ZURYNN_ANTHROPIC_API_KEY`/`DO_SPACES_*`
  credentials: Spaces upload, the Claude parse call, and the DB writes all
  confirmed working against real test documents.
- **Subject matching prefers an exact slug match over a name-based upsert.**
  `parseCurriculumPdf` is given the live list of existing `Subject`
  slugs/names and returns `subjectSlug` (set only when it recognizes an
  existing subject) alongside `subjectName`; the action tries
  `findUnique({slug})` first, falling back to the name-based upsert only for
  genuinely new subjects. Without this, a differently-phrased subject in an
  uploaded document (e.g. "Science and Technology" vs. the seeded "Science &
  Technology") would silently fork into a near-duplicate `Subject` row
  instead of reusing the existing one — verified against both a
  differently-worded existing subject and a genuinely new one (a Mandarin
  test document, correctly not folded into Core French).
- Server-side Claude calls (this file and `src/lib/worksheet-generator.ts`/
  `worksheet-grader.ts`) read `ZURYNN_ANTHROPIC_API_KEY`, not
  `ANTHROPIC_API_KEY` — see the comment in `.env.example` for why (a
  system-level `ANTHROPIC_API_KEY` can silently shadow `.env`'s value, since
  Next.js's env loading never overwrites an already-set process variable).

**Phase 4 (Video resources) was skipped for now** in favor of Phase 5 — the
admin-curated default resource layer described in the `Resource` section
above is still seed/script-only, no UI. Revisit alongside Phase 6.

**Phase 5 (Teaching examples & worksheets) is done and verified
end-to-end**, including live Claude generation/grading against a real API
key. Worksheets are **child-driven, not parent-started** — a parent manages
curriculum (skip/replace/resources) on `/children/[id]/curriculum`, but a
child does the actual lesson via their own PIN-scoped session:
`/kid` (subject picker) → `/kid/[subject]` (expectation list, real
Start/Continue/Review state) → `/worksheets/[id]` (interactive form when
`READY` and owned by that child; read-only results for anyone else who owns
it, i.e. the parent).

- **`Worksheet` model** (`prisma/schema.prisma`): one row per generation —
  a child can have many over time per expectation (a "Try again" always
  generates fresh, never reuses), so callers always want the latest. Stores
  `questions`/`answers`/`results` as `Json` rather than relational tables —
  deliberately, to keep this phase's scope contained; revisit if per-question
  analytics become a real requirement later (e.g. for Phase 7).
- **Generation** (`src/lib/worksheet-generator.ts`, `generateWorksheet`) —
  same forced-tool-use Anthropic SDK pattern as `curriculum-parser.ts`.
  Produces a short teaching explanation plus 5-6 questions mixing
  `MULTIPLE_CHOICE`, `SHORT_ANSWER`, and `FREE_RESPONSE` (the latter carries
  a `rubric` instead of a single correct answer).
- **Grading** (`src/lib/worksheet-grader.ts`) — `MULTIPLE_CHOICE`/
  `SHORT_ANSWER` are graded with plain normalized-string comparison, no API
  call. `FREE_RESPONSE` questions are graded with **one batched Claude call
  per submission** (`gradeFreeResponses`, matched back by question `id`, not
  array order) — not one call per question, to keep cost/latency bounded.
- **Error handling matters here more than elsewhere in the app**: unlike a
  parent-facing form where a failure just shows an inline error, worksheet
  generation/grading happens inside redirect-driven fire-and-forget actions
  (`startWorksheet`/`retryWorksheet` in `src/lib/worksheet-actions.ts`) that
  a *child* is waiting on. Both wrap their Claude calls in try/catch — a
  generation failure redirects back to `/kid/[subject]?worksheetError=1`
  (rendered as a plain-language banner) instead of throwing into Next.js's
  generic error page, and no `Worksheet` row is created on failure. A
  grading failure in `submitWorksheet` returns `{error}` without marking the
  worksheet `SUBMITTED`, so the child can just resubmit rather than being
  stuck with an ungraded, unretriable worksheet.
- **PDF export** (`src/lib/pdf/worksheet-pdf.tsx`, `@react-pdf/renderer`;
  route: `src/app/api/worksheets/[id]/pdf/route.tsx`) — questions on the
  first page(s), full answer key on the last page, same convention as the
  `homeschool-practice-questions` skill's output. Accessible to the owning
  child or the owning parent, same combined auth check as the worksheet page.
- **`getEffectiveExpectations`** (`src/lib/curriculum-query.ts`) — the
  SKIP/REPLACE override-resolution logic, extracted out of the parent
  subject page so both it and the new child-facing `/kid/[subject]` page
  share one implementation instead of two copies drifting apart.

**Phase 6 (Admin panel & shared resource curation) is done and verified
end-to-end.** Added `/admin`, scoped to Resource curation only —
worksheets are untouched, per the decision recorded in the Phase 6 plan
not to build admin-authored worksheet templates (would need
`Worksheet.childId` to become optional, and sits in tension with the
"generated fresh" worksheet positioning). Verified live: an admin-added
video resource on a Grade 1 Mathematics expectation showed up correctly
on that grade's child session (`/kid`) and on the parent's curriculum
page with the existing "(video, admin)" label; `removeAdminResource`
confirmed to only delete `addedByParentId: null` rows, leaving a
same-expectation parent-added resource untouched. (Phase 6 originally
gated `/admin` with a `Parent.role` flag — since replaced by the separate
`Admin` identity described in "Identity model" above; the resource
curation UI itself is unchanged.)

**Admin identity, password reset, and account management is done and
verified end-to-end** (see "Identity model: Parent, Child, Admin" above
for the full design). Verified live: `prisma/create-admin.ts` creates a
real admin; `/admin/login` (not `/login`) is the only way in, and
unauthenticated access to any `/admin/*` route redirects to
`/admin/login`, not `/home`; an admin session and a parent session
coexist in the same browser without interfering with each other;
suspending a parent from `/admin/accounts` immediately kills that
parent's live session (next request redirects to `/login`) and blocks
re-login with the correct password until reactivated; the full
`/forgot-password` → email → `/reset-password?token=...` → new password
→ login flow works end-to-end (tested by reading the generated token
directly from the DB in lieu of a real inbox — email *delivery* itself
still needs a real `RESEND_API_KEY` to verify, the local `.env` only has
a placeholder); a used or invalid reset token is correctly rejected on
a second visit to the same link.

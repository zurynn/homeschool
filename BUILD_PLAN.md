# Homeschool App — Build Plan

## Overview
Cloud-hosted, multi-device web app for managing homeschooling across multiple children and grade levels. Parent-controlled, with per-child PIN access, Ontario-curriculum-aligned content, AI-assisted content generation, and progress dashboards.

## Architecture

**Hosting:** DigitalOcean App Platform, deployed straight from GitHub (push to `main` auto-deploys).

**Application:** Next.js (App Router, TypeScript) full-stack — frontend + API routes/server actions in one deployable app. Responsive design; installable PWA shell (manifest + service worker caching static assets) built in from Phase 1.

**Data:**
- DigitalOcean Managed Postgres — parents, children, curriculum expectations, content items, activities/progress, tutor chat logs
- DigitalOcean Spaces (S3-compatible) — uploaded curriculum documents, generated worksheet PDFs

**AI:** Anthropic API (Claude) — worksheet/teaching-example generation, curriculum document parsing, tutor chat.

**Video:** Curated YouTube links stored in Postgres, embedded client-side. No backend integration needed.

**Email:** Configure email sending via environment variables only (`SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS`). Never hardcode a provider. For local dev, these should point to a Mailtrap sandbox; production values get set in DigitalOcean App Platform's environment settings, not in code.

## Access model
- Parent account (email/password) is the primary login.
- Each child gets their own profile with a PIN.
- Admin panel setting: toggle whether parent login is required before the child profile picker, or children can go straight to PIN entry.

## Curriculum

**Base library:** built-in Ontario curriculum, pre-seeded by grade and subject — canonical and shared across every family. Parent actions never edit these rows directly.

**Custom upload flow:** parent uploads a PDF/DOC; Claude parses it into the same structured expectation format and it's added to the library (e.g. a different provincial curriculum, French Immersion, etc.) — same trust model as the base library, not a per-child thing.

**Per-child curriculum overlay:** a child's actual working plan is the base library plus that child's own overrides — never a mutation of shared rows. A parent can, per child:
- Remove/skip a base expectation (marked skipped, not deleted — stays visible for re-adding later)
- Add a custom expectation (free text) that isn't in the base library
- Replace a base expectation with their own custom version, scoped to that child

**Custom (non-Ontario) subjects:** parents can add lightweight subjects entirely outside the curriculum-expectation structure — e.g. home management, cooking, music, a bible study plan. Just a name, description, and attached video/lesson-plan resources. Deliberately no worksheets, auto-grading, or expectation structure — that machinery stays reserved for real curriculum subjects, since most skills-based learning doesn't naturally fit a quiz format and building full parity here would be a much bigger, likely-unused lift.

**Video & lesson-plan resources:** admin-curated YouTube links stay the default per curriculum area (Phase 4, unchanged). Parents can *additionally* attach their own videos and lesson-plan text/links to any curriculum expectation (base, custom-uploaded, or per-child override) or custom subject — this is additive, not a replacement for admin curation.

**AI-generated lesson plans stay deferred to Phase 9.** Phase 3 only builds the data model and a manual-entry UI for parents to add/link resources themselves; see "Weekly AI-generated lesson plans" in the Future roadmap below — that's where Claude actually generates plan content, once the tutor/Claude integration work happens, so the AI plumbing isn't built twice.

**UI:** a child's curriculum lives behind a per-child sidebar (subject nav) with each subject shown as a card grid — one card per expectation, matching an approved design mockup. Two of the mockup's elements (status badges like "Completed"/"In Progress", and a "Resume/Start/Review" action per card) depend on progress tracking (Phase 7) and real lesson content (Phase 5), neither of which exist yet. Those were built as clearly-marked, non-functional visual placeholders rather than either faking backend data or stripping the mockup down to less than what was asked for — see CLAUDE.md's "cosmetic-only placeholder elements" note for exactly what's real vs. decorative. **When Phase 5 and 7 land, replace these placeholders instead of building progress tracking/lesson-launch alongside them.**

## Worksheets & practice tests
Structured question data (type, correct answer, difficulty tag) from the start — supports both PDF export and full on-screen interactive answering with auto-grading. The difficulty tag is included now to support adaptive difficulty later without reworking existing content.

## Build phases

1. **Foundation** — repo scaffold, Postgres schema, parent auth + child PIN system with admin toggle, PWA shell, DigitalOcean App Platform deploy pipeline wired to GitHub.
2. **Child & grade registration** — parent creates child profiles, assigns grade, manages PINs.
3. **Curriculum** — built-in Ontario library + custom upload/parse; per-child overlay for add/remove/replace of expectations; lightweight custom (non-Ontario) subjects; parent-added video/lesson-plan resources; sidebar + card-grid UI (see Curriculum section above for the full breakdown).
4. ~~**Video resources**~~ — **skipped, merged into Phase 6.** Originally scoped as admin curation of vetted YouTube links per curriculum area via a seed script. Rather than build a throwaway seed-script layer for video links only, then replace it with a real admin UI in Phase 6 anyway, Phase 4 was folded directly into Phase 6's broader admin panel (which covers video links, lesson plans, *and* worksheets, all through one real UI instead of a seed script). Parents can still attach their own resources per item as of Phase 3, independent of this.
5. **Teaching examples & worksheets** — Claude-generated explanations, examples, worksheets/tests; PDF export + interactive on-screen answering with auto-grading. **Done** — child-driven via `/kid` → `/kid/[subject]` → `/worksheets/[id]`, auto-grading (objective questions graded server-side, free-response via one batched Claude call per submission), PDF export, all verified end-to-end against a live API key.
6. **Admin panel & shared resource curation** — admin-gated UI to add/manage video links and lesson plans against the shared curriculum library (`CurriculumExpectation`/`Resource`). Since `Resource` already attaches to the shared expectation rather than to a specific child, anything added here is automatically visible to every family's kids in that grade — no new sharing model needed, just a real UI over the existing one. Absorbs Phase 4 (see above). **Done** — a real 3-role model (Admin/Parent/Kid, `Parent.role` field) landed instead of the single admin flag originally sketched here; scope stayed Resources-only, not worksheets (see CLAUDE.md's Phase 6 note for why).
7. **Progress tracking** — auto-graded and manually logged activities roll up into mastery status per child, per curriculum expectation.
8. **Dashboards** — kid-facing progress view (streaks, stage progress); parent dashboard with widgets and multi-child comparison.
9. **AI tutor chat** — child-facing "ask anything" chat with age-appropriate guardrails; parent-reviewable transcripts.
10. **Break-time games** (later) — lightweight browser games between lessons; candidate to adapt the existing Adventure Quest game spec.

## Future roadmap (design-aware, not yet scheduled)
- Adaptive difficulty (mastery-based progression) — schema hook already in place via the Phase 5 difficulty tag
- Weekly AI-generated lesson plans — data model and manual-entry UI land in Phase 3; actual generation is Phase 9 (AI tutor) scope
- Gamification (badges, rewards, streaks)
- Daily reminders/notifications
- Homeschool portfolio/compliance export
- Printable report cards
- Full offline data sync (beyond the basic installable PWA shell)
- Import supplementary content from Khan Academy/IXL

## Workflow
- GitHub repo tracks the build; one epic/milestone per phase on a GitHub Projects board.
- Claude Code (desktop/terminal) executes each phase via scoped prompts, committing incrementally — same pattern used for the Adventure Quest build.
- This planning doc and related reference material belong in a Claude Project so future build sessions start with full context.

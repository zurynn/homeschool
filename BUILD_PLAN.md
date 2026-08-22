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

## Access model
- Parent account (email/password) is the primary login.
- Each child gets their own profile with a PIN.
- Admin panel setting: toggle whether parent login is required before the child profile picker, or children can go straight to PIN entry.

## Curriculum
- Built-in Ontario curriculum library, pre-seeded by grade and subject.
- Custom upload flow: parent uploads PDF/DOC, Claude parses it into the same structured expectation format.

## Worksheets & practice tests
Structured question data (type, correct answer, difficulty tag) from the start — supports both PDF export and full on-screen interactive answering with auto-grading. The difficulty tag is included now to support adaptive difficulty later without reworking existing content.

## Build phases

1. **Foundation** — repo scaffold, Postgres schema, parent auth + child PIN system with admin toggle, PWA shell, DigitalOcean App Platform deploy pipeline wired to GitHub.
2. **Child & grade registration** — parent creates child profiles, assigns grade, manages PINs.
3. **Curriculum** — built-in Ontario library + custom upload/parse.
4. **Video resources** — admin curation of vetted YouTube links per curriculum area.
5. **Teaching examples & worksheets** — Claude-generated explanations, examples, worksheets/tests; PDF export + interactive on-screen answering with auto-grading.
6. **Progress tracking** — auto-graded and manually logged activities roll up into mastery status per child, per curriculum expectation.
7. **Dashboards** — kid-facing progress view (streaks, stage progress); parent dashboard with widgets and multi-child comparison.
8. **AI tutor chat** — child-facing "ask anything" chat with age-appropriate guardrails; parent-reviewable transcripts.
9. **Break-time games** (later) — lightweight browser games between lessons; candidate to adapt the existing Adventure Quest game spec.

## Future roadmap (design-aware, not yet scheduled)
- Adaptive difficulty (mastery-based progression) — schema hook already in place via the Phase 5 difficulty tag
- Weekly AI-generated lesson plans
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

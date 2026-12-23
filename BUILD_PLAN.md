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

## Design (decided Dec 22, 2026)

Reference mockups: the "Homeschool app: 3 styles for the kids' dashboard" design canvas, page "Two looks: younger and older". It has tap-through screens and a style guide for each look.

### Two looks, one set of screens
Every kid screen uses the same layout and components. Only the theme changes.

| | Bright (default for Grades 1–3) | Calm (default for Grades 4 and up) |
|---|---|---|
| Feel | Game-like: daily quest, stars, streak, treasure chest | Quieter: plain numbers and bars, badges |
| Font | Fredoka | Lexend |
| Buttons | Chunky, with a 6 px darker bottom edge | Flat, with a thin 2 px edge |
| Corners | 18–22 px | 12–16 px |
| Min tap target | 56 px | 48 px |
| Min body text | 18 px | 16 px |

- The child profile stores its look (`theme`: `bright` | `calm`), set from the grade when the profile is created.
- Older kids can switch looks in their own settings.

### Colour tokens

| Token | Bright | Calm | Used for |
|---|---|---|---|
| primary | #1F6FEB | #22577A | Headers, main buttons |
| primary-dark | #174EA6 | #173E58 | Button edges |
| reward | #FFD23F | #E9C46A | Stars, rewards, badges |
| tutor | #FF6B4A | #7FB7BE | Tutor screen and button |
| math | #D9432B | #B5473A | Math lessons |
| reading | #7C3AED | #5B4B8A | Reading lessons |
| science / success | #15803D | #2E7D5B | Science lessons, correct answers |
| background | #FFF6E0 | #F1F5F7 | Page background |
| text | #2B1B0E | #1F2933 | Main text |
| text-muted | #5C4A3A | #52606D | Secondary text |
| card-edge | #E6D3A8 | #D5DEE5 | Card and button edges |

Implement as CSS variables under `[data-theme="bright"]` and `[data-theme="calm"]` on the app root, so components never hard-code a colour.

### Rules for every kid screen (both looks)
- One main action per screen, in the biggest button.
- Read-aloud on every question and on lesson text; captions on videos.
- Progress always visible (quest or plan bar, stars, streak).
- Gentle feedback: "Not quite, try again" with a hint, never a red X.
- Each subject keeps its colour (math, reading, science).
- The tutor screen always shows that a parent can see the chats.
- Original illustrations only; no licensed characters.

### Screens covered by the mockups
1. Who's learning (profile picker)
2. Secret code (PIN pad)
3. Today's quest / today's plan (kid dashboard)
4. Lesson question (interactive answer with right/wrong feedback and hint)
5. Lesson done (stars earned, reward progress, next lesson)
6. Ask the tutor (chat with read-aloud, microphone and quick replies)
7. Learning page (Watch, Learn, Try: video, key ideas, new words, hands-on activity, quiz and tutor buttons)

Parent screens are not designed yet.

## Curriculum
- Built-in Ontario curriculum library, pre-seeded by grade and subject.
- Custom upload flow: parent uploads PDF/DOC, Claude parses it into the same structured expectation format.

## Worksheets & practice tests
Structured question data (type, correct answer, difficulty tag) from the start — supports both PDF export and full on-screen interactive answering with auto-grading. The difficulty tag is included now to support adaptive difficulty later without reworking existing content.

## Build phases

1. **Foundation** — repo scaffold, Postgres schema, parent auth + child PIN system with admin toggle, PWA shell, DigitalOcean App Platform deploy pipeline wired to GitHub. Theme tokens for both looks (CSS variables), Fredoka and Lexend fonts, and the shared kid components (buttons, cards, progress bar, read-aloud button).
2. **Child & grade registration** — parent creates child profiles, assigns grade, manages PINs. Each profile gets a look (bright or calm) defaulted from its grade; kid-facing profile picker and PIN screens per the mockups.
3. **Curriculum** — built-in Ontario library + custom upload/parse.
4. **Video resources** — admin curation of vetted YouTube links per curriculum area, shown on the learning page (Watch, Learn, Try) per the mockups.
5. **Teaching examples & worksheets** — Claude-generated explanations, examples, worksheets/tests; PDF export + interactive on-screen answering with auto-grading. On-screen questions follow the lesson-question and lesson-done mockups.
6. **Progress tracking** — auto-graded and manually logged activities roll up into mastery status per child, per curriculum expectation.
7. **Dashboards** — kid-facing progress view (streaks, stage progress) built from the today's-quest / today's-plan mockups in both looks; parent dashboard with widgets and multi-child comparison.
8. **AI tutor chat** — child-facing "ask anything" chat with age-appropriate guardrails; parent-reviewable transcripts. Screen follows the Ask the tutor mockup.
9. **Break-time games** (later) — lightweight browser games between lessons; candidate to adapt the existing Adventure Quest game spec.

## Future roadmap (design-aware, not yet scheduled)
- Adaptive difficulty (mastery-based progression) — schema hook already in place via the Phase 5 difficulty tag
- Weekly AI-generated lesson plans
- Gamification (badges, rewards, streaks) — the mockups already show stars, a streak and a reward progress bar, so the dashboards need at least simple counters for these
- Daily reminders/notifications
- Homeschool portfolio/compliance export
- Printable report cards
- Full offline data sync (beyond the basic installable PWA shell)
- Import supplementary content from Khan Academy/IXL
- Parent-side screens in the new look

## Workflow
- GitHub repo tracks the build; one epic/milestone per phase on a GitHub Projects board.
- Claude Code (desktop/terminal) executes each phase via scoped prompts, committing incrementally — same pattern used for the Adventure Quest build.
- This planning doc and related reference material belong in a Claude Project so future build sessions start with full context.

# Zurynn — Design System

> **Read this before building any screen or component.** Zurynn has one brand and two registers: **Zurynn Home** (parent-facing, calm) and **Zurynn World** (kid-facing, playful). They share a token spine so the product never feels like two apps stapled together. This doc is the source of truth for both codebases — the Next.js web app and the Adventure Quest Expo app.

---

## 1. The concept

One accent color and one motif — the trail — appear in both registers at different volumes. Everything else (background, type, radius, shadow weight) shifts to match who's looking at the screen: a parent scanning a dashboard, or a kid tapping through a map.

| | Zurynn Home | Zurynn World |
|---|---|---|
| Audience | Parent | Child |
| Feeling | Calm, editorial, trustworthy | Bright, rounded, game-like |
| Display font | Fraunces | Fredoka |
| Body font | Public Sans | Nunito |
| Radius | 8–14px | 20px, full pill |
| Codebase | Next.js web app | Expo / React Native (Adventure Quest) |

---

## 2. Color tokens

**Brand spine** — identical in both registers, never shifts:

| Token | Hex | Use |
|---|---|---|
| Ink | `#232B3B` | Primary text, parent dark surfaces, kid-mode outlines |
| Paper | `#FBF8F2` | Home background |
| Waypoint | `#E8A23D` | The one accent that appears everywhere |
| XP Purple | `#8B5CF6` | Reward currency — same value in both registers |

**Zurynn Home (muted):**

| Token | Hex | Use |
|---|---|---|
| Slate | `#5B6472` | Secondary text, captions |
| Meadow | `#3F7856` | Progress, success, mastery states |
| Coral | `#D9694A` | Needs-attention, gentle alerts |
| Rule | `#E4DED2` | Hairline borders |

**Zurynn World (bright):**

| Token | Hex | Use |
|---|---|---|
| Sun | `#F5A623` | Saturated Waypoint — buttons, current-stage glow |
| Sky | `#4A90E2` | Secondary kid accent |
| Cream | `#FFF8E7` | World background |

### For the Next.js app — add as `src/styles/tokens.css`:

```css
:root{
  --ink:#232B3B;
  --paper:#FBF8F2;
  --waypoint:#E8A23D;
  --sun:#F5A623;
  --meadow:#3F7856;
  --meadow-bright:#5AAF5A;
  --coral:#D9694A;
  --coral-bright:#F2603C;
  --slate:#5B6472;
  --rule:#E4DED2;
  --sky:#4A90E2;
  --cream:#FFF8E7;
  --xp:#8B5CF6;
  --r-sm:8px;
  --r-md:14px;
  --r-kid:22px;
  --r-pill:999px;
}
```

### For Adventure Quest — extend the existing `src/utils/colors.ts`, don't replace it:

```ts
export const Colors = {
  // --- existing, unchanged — these already match Zurynn World ---
  primary:    "#F5A623",   // = Sun
  secondary:  "#4A90E2",   // = Sky
  correct:    "#4CAF50",   // semantic — leave as-is
  wrong:      "#F44336",   // semantic — leave as-is
  locked:     "#9E9E9E",   // semantic — leave as-is
  completed:  "#FFD700",   // semantic — leave as-is
  background: "#FFF8E7",   // = Cream
  surface:    "#FFFFFF",
  text:       "#2C2C2C",
  textMuted:  "#757575",
  obstacle:   "#E53935",
  xpBar:      "#8B5CF6",   // = XP Purple

  // --- add — only used if the game ever renders a Home-style surface ---
  homeInk:    "#232B3B",
  homePaper:  "#FBF8F2",
  homeSlate:  "#5B6472",
};
```

---

## 3. Typography

**Zurynn Home:**
- Display — `Fraunces` (weights 500/600/700, optical sizing). Used sparingly, for headlines only.
- Body — `Public Sans` (400/500/600/700). Data and long text use tabular figures.

**Zurynn World:**
- Display — `Fredoka` (already loaded in Adventure Quest's `app/_layout.tsx`)
- Body — `Nunito` (already loaded)

Web import (Next.js `<head>`):
```
https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Public+Sans:wght@400;500;600;700&family=Fredoka:wght@500;600;700&family=Nunito:wght@400;600;700;800&display=swap
```

---

## 4. The trail (signature motif)

A single dashed path, reused everywhere, at different volumes:
- **Home** — thin (2–3px), Rule-grey, a handful of small dots. Used as a quiet breadcrumb or a seam between two panels.
- **World** — thick (5–7px), Waypoint/Sun gradient, larger glowing nodes. This *is* the map — the literal path a child walks between destinations.

Rule: use it as connective tissue between sections or as the actual map path — never as pure decoration. One trail per screen, maximum.

---

## 5. Imagery

Two treatments, one rule — every subject gets a `photo-card` once a real photo exists, or an `illus-card` (inline SVG) until it does. Never stock photography, never base64.

**Real photo (`photo-card`):** the photo runs full-bleed in a 3:4 card, with a duotone wash on top — Ink blended into that subject's brand color, `mix-blend-mode: multiply`, ~28% opacity — then a caption strip (subject tag + short caption) anchored to the bottom.

**Illustration fallback (`illus-card`):** same card shape and caption treatment, but inline SVG in the Zurynn palette instead of a photo, with a small "Illustrated" badge top-left. Swap it for a `photo-card` the moment a real photo exists — same size, same caption, only the source changes.

**As of this version, every core subject already has a real photo:**

| Subject | File |
|---|---|
| Science & Technology | `images/science-nature-harvest.jpg` |
| Nature study | `images/science-nature-wildlife.jpg` |
| Health & PE | `images/healthpe-active-living.jpg` |
| Mathematics | `images/math-counting-sort.jpg` |
| Language — Reading | `images/language-reading-storycard.jpg` |
| Language — Writing | `images/language-writing-coloring.jpg` |

Plus four supporting accent photos: `science-nature-observation.jpg`, `science-nature-fieldtrip.jpg`, `math-counting-excavation.jpg`, `language-writing-outing.jpg`. The `illus-card` pattern stays documented in `zurynn-design-system.html`'s Imagery section for whatever subject needs it next (Social Studies, The Arts, Core French).

**Naming:** `images/<subject>-<descriptor>.jpg`. In the Next.js app, these move to `/public/images/subjects/` and get referenced with a leading slash via `next/image`:

```tsx
import Image from 'next/image';
<Image
  src="/images/subjects/science-nature-harvest.jpg"
  alt="Two kids holding freshly harvested garlic in the garden"
  width={640} height={853}
/>
```

---

## 6. Voice

- Active voice. A button says what happens: "Log in," not "Submit."
- Home speaks to the parent directly and plainly — no hype.
- World speaks to the child — short sentences, exclamation points earned, not default.
- Errors explain what happened and what to do next. They don't apologize.

---

## 7. Reference screens

Static HTML previews — read for structure, spacing, and interaction patterns. **Do not copy the raw HTML/CSS into either codebase** — the real targets are React (Next.js) and React Native (Expo), and these were built as design references, not production markup. They depend on the `images/` folder sitting next to them — keep it alongside when moving these into the repo.

| File | Demonstrates |
|---|---|
| `zurynn-design-system.html` | Full token reference, live Home/World toggle, and the Imagery pattern (§5) side by side |
| `zurynn-landing-page.html` | Hero split pattern, trail seam, paired feature columns, and the real-photo showcase section |
| `zurynn-login.html` | Home-only utility screen, streak micro-interaction |

---

## 8. Instructions for Claude Code

> 📌 Read this whole file before writing any styling or component code. If a prompt asks you to build a screen and you're unsure which register it belongs to, check the audience: parent-facing → Home, child-facing → World.

1. For the Next.js app: create `src/styles/tokens.css` with the block in §2, verbatim.
2. For Adventure Quest: extend `src/utils/colors.ts` per §2 — do not touch `correct` / `wrong` / `locked` / `completed`.
3. Load fonts per §3, per platform (Google Fonts `<link>` on web, `expo-font` in Expo — Expo side is already wired).
4. Move every file in `design-reference/images/` into `public/images/subjects/` — filenames stay identical, don't rename.
5. Before building a new screen, open the closest matching file in §7 for layout and spacing reference.
6. Build real components (`photo-card` → a `SubjectPhoto` component, etc.) rather than copying the reference HTML — see §5 for the imagery pattern specifically.
7. Any new accent color must be justified against §1's audience table before it's added — don't introduce a third register.

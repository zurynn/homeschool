---
name: Zurynn Homeschooler
colors:
  surface: '#f8f9ff'
  surface-dim: '#d7dae1'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f1f3fb'
  surface-container: '#ebeef5'
  surface-container-high: '#e6e8ef'
  surface-container-highest: '#e0e2ea'
  on-surface: '#181c21'
  on-surface-variant: '#404751'
  inverse-surface: '#2d3136'
  inverse-on-surface: '#eef1f8'
  outline: '#717783'
  outline-variant: '#c0c7d3'
  surface-tint: '#0061a5'
  primary: '#005e9f'
  on-primary: '#ffffff'
  primary-container: '#0077c8'
  on-primary-container: '#fbfbff'
  inverse-primary: '#9fcaff'
  secondary: '#a83900'
  on-secondary: '#ffffff'
  secondary-container: '#fe651f'
  on-secondary-container: '#571a00'
  tertiary: '#904700'
  on-tertiary: '#ffffff'
  tertiary-container: '#b55b00'
  on-tertiary-container: '#fffaf9'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d2e4ff'
  primary-fixed-dim: '#9fcaff'
  on-primary-fixed: '#001d36'
  on-primary-fixed-variant: '#00497e'
  secondary-fixed: '#ffdbce'
  secondary-fixed-dim: '#ffb59a'
  on-secondary-fixed: '#380d00'
  on-secondary-fixed-variant: '#802a00'
  tertiary-fixed: '#ffdcc6'
  tertiary-fixed-dim: '#ffb785'
  on-tertiary-fixed: '#301400'
  on-tertiary-fixed-variant: '#713700'
  background: '#f8f9ff'
  on-background: '#181c21'
  surface-variant: '#e0e2ea'
  brand-green: '#78BE20'
  brand-red: '#DA291C'
  accent-purple: '#9B51E0'
  accent-yellow: '#FFD700'
  surface-soft-purple: '#F3E8FF'
  surface-warm-yellow: '#FFF9E5'
typography:
  headline-xl:
    fontFamily: Quicksand
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Quicksand
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-md:
    fontFamily: Quicksand
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-bold:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '700'
    lineHeight: 20px
    letterSpacing: 0.05em
  headline-lg-mobile:
    fontFamily: Quicksand
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-margin: 24px
  gutter: 16px
  section-gap: 64px
  card-padding: 24px
---

## Brand & Style

The design system is engineered to be a supportive co-pilot for homeschooling families. It prioritizes a **Neuro-Inclusive Modern** aesthetic, blending the energetic optimism of early education with the clarity required for high-focus digital learning. The interface evokes feelings of encouragement, organization, and safety, specifically addressing the executive function needs of neurodivergent students and busy parents.

The visual style leverages **Soft Minimalism**—large amounts of negative space to reduce cognitive overload, paired with high-fidelity tactile elements that make the digital experience feel grounded and physical. It uses soft roundedness and friendly geometry to maintain an approachable "family-first" atmosphere without sacrificing the professional authority of an accredited curriculum.

Unlike Zurynn's earlier two-register system (a muted "parent" theme and a separate bright "kid" theme), this system is deliberately **one unified experience** — the same tokens and components serve parents and children alike, calm enough for focused work and warm enough not to feel clinical.

## Colors

The palette is anchored by a vibrant four-color primary system derived from the brand's core identity. These colors are used functionally to categorize subjects and progress. 

- **Primary Blue (#0077C8):** Used for primary navigation, core CTAs, and math/science contexts.
- **Secondary Orange (#E35205):** Used for interactive milestones, onboarding, and physical/hands-on activity sections.
- **Brand Green & Red:** Reserved for success states, accreditation badges, and high-urgency alerts or promotions.
- **Accent Palette:** Soft purples and warm yellows are utilized as background floods for specific modules to create visual distinction between lesson types without introducing high-contrast jarring transitions.

Neutral tones are strictly kept to soft grays and off-whites to prevent the "starkness" of pure white, which can be overstimulating for some users.

## Typography

Typography is used as a primary tool for information hierarchy. **Quicksand** provides a friendly, rounded terminal that feels approachable and "human," used exclusively for headlines and major value propositions. **Inter** is the functional workhorse for all body content, offering high legibility and a neutral tone that balances the playfulness of the headers.

Line heights are intentionally generous (1.5x minimum) to aid tracking for readers with dyslexia or attention difficulties. Headline sizing is aggressively scaled to ensure clear section entry points.

## Layout & Spacing

The layout utilizes a **12-column fluid grid** for desktop and a **single-column fluid layout** for mobile PWAs. To combat cognitive load, the system enforces a "One Goal Per Screen" rule, using large vertical gaps (64px+) between major content sections.

Key layout principles:
- **Vertical Rhythm:** Every element is placed on an 8px baseline grid.
- **Comfort Margins:** A minimum 24px safe area is maintained on all mobile screens to prevent accidental triggers.
- **Card-Centricity:** Related information is always grouped within cards to provide clear visual boundaries.

## Elevation & Depth

Hierarchy is achieved through **Tonal Layering** and soft, ambient shadows. 
- **Surface Level 0:** Light gray or off-white background.
- **Surface Level 1 (Cards):** Pure white with a very soft, diffused shadow (Blur: 20px, Opacity: 4% Black). 
- **Active State:** Elements that are clicked or dragged receive a secondary "lift" (Blur: 30px, Opacity: 8% Black) to provide tactile feedback.

Avoid heavy borders or high-contrast outlines; instead, use subtle background shifts to define secondary areas like sidebars or progress trackers.

## Shapes

The shape language is consistently "Soft and Safe."
- **Standard UI Elements:** Buttons and inputs use a 0.5rem (8px) radius.
- **Container Elements:** Cards and large content blocks use a 1rem (16px) or 1.5rem (24px) radius to emphasize the friendly, educational nature of the product.
- **Interactive Tags:** Pill shapes (full rounding) are used for "Accredited" or "New" badges to distinguish them from actionable buttons.

## Components

### Buttons
Primary buttons are large (min-height 56px) with bold labels and centered icons. They use the primary blue or orange. Secondary buttons use "ghost" styles with a 2px stroke.

### Cards
Cards are the primary container. They must include a `16px` padding minimum and `24px` corner radius. Cards should never be cluttered; if a card contains more than 3 lines of text, it should utilize an accordion or "read more" expansion.

### Chips & Badges
Small, rounded indicators for grade levels (e.g., "Grade 4") or subject types. Use the primary color palette with 10% opacity backgrounds and 100% opacity text for high legibility with soft aesthetics.

### Input Fields
Inputs must have a minimum height of 48px to ensure they are easy touch targets. Labels are always visible (not floating) to accommodate users with memory-based executive function challenges.

### Navigation
For the PWA, a bottom-anchored tab bar provides the primary navigation for kids, while a top-right "Parent Settings" gear icon is separated to prevent accidental navigation away from lessons.

## Implementation notes (Zurynn-specific)

This doc is the source of truth for tokens/typography/spacing; how it maps
onto this codebase:

- Raw color/radius/shadow values live in `src/styles/tokens.css` on
  `:root`. Radius and shadow raw tokens use short prefixes (`--r-sm`,
  `--sh-card`) distinct from the Tailwind-facing names below, since Tailwind
  v4's `@theme inline` can't self-reference a variable of the same name.
- `src/app/globals.css`'s `@theme inline` block maps every raw token to its
  Tailwind utility name (`--color-primary: var(--primary)`, `--radius-xl:
  var(--r-xl)`, `--shadow-card: var(--sh-card)`, `--font-display: var(--font-quicksand)`,
  `--font-body: var(--font-inter)`), which is what generates classes like
  `bg-primary`, `text-on-surface-variant`, `rounded-xl`, `shadow-card`,
  `font-display`.
- The doc's 6-tier `rounded` scale is consolidated to 5 tiers in the app:
  `radius-sm` (4px), `radius-md` (8px, buttons/inputs), `radius-lg` (16px),
  `radius-xl` (24px, cards), `radius-pill` (9999px, chips).

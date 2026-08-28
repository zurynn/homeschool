import {
  Calculator,
  BookOpen,
  FlaskConical,
  Globe,
  Palette,
  Languages,
  Dumbbell,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

// Keyed by Subject.slug. Shared by the parent curriculum sidebar
// (CurriculumSidebarNav) and the kid sidebar (KidSidebarNav) — one
// mapping, not two copies drifting apart.
export const SUBJECT_ICONS: Record<string, LucideIcon> = {
  mathematics: Calculator,
  language: BookOpen,
  "science-technology": FlaskConical,
  "social-studies": Globe,
  "the-arts": Palette,
  "core-french": Languages,
  "health-pe": Dumbbell,
};

export const DEFAULT_SUBJECT_ICON: LucideIcon = BookOpen;

// CustomSubject has no slug-based mapping (parents name these freely —
// "Cooking", "Piano", etc.) — one generic icon for all of them.
export const CUSTOM_SUBJECT_ICON: LucideIcon = Sparkles;

export function getSubjectIcon(slug: string): LucideIcon {
  return SUBJECT_ICONS[slug] ?? DEFAULT_SUBJECT_ICON;
}

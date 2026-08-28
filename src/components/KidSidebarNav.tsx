"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { getSubjectIcon, CUSTOM_SUBJECT_ICON } from "@/lib/subject-icons";

const COLLAPSE_STORAGE_KEY = "zurynn-kid-sidebar-collapsed";

type SubjectItem = { id: string; name: string; slug: string; count: number };
type CustomSubjectItem = { id: string; name: string; count: number };

export function KidSidebarNav({
  subjects,
  customSubjects,
}: {
  subjects: SubjectItem[];
  customSubjects: CustomSubjectItem[];
}) {
  const pathname = usePathname();
  // Defaults to expanded on first render (server and client must match to
  // avoid a hydration mismatch) — the real stored preference is read after
  // mount, same guard pattern as any other client-storage read.
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      // Deliberately reading localStorage post-mount rather than as a
      // useState lazy initializer — the server has no localStorage, so
      // doing it there would make the client's first hydration render
      // disagree with the server-rendered HTML. This one-time sync read
      // is the correct pattern for that, even though the lint rule below
      // generically flags any setState-in-effect.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (window.localStorage.getItem(COLLAPSE_STORAGE_KEY) === "1") setCollapsed(true);
    } catch {
      // localStorage unavailable (private browsing, etc.) — stay expanded
    }
  }, []);

  function toggleCollapsed() {
    const next = !collapsed;
    setCollapsed(next);
    try {
      window.localStorage.setItem(COLLAPSE_STORAGE_KEY, next ? "1" : "0");
    } catch {
      // ignore — collapse still works for this render, just won't persist
    }
  }

  const items = [
    ...subjects.map((s) => ({
      href: `/kid/${s.slug}`,
      label: s.name,
      count: s.count,
      Icon: getSubjectIcon(s.slug),
    })),
    ...customSubjects.map((s) => ({
      href: `/kid/custom/${s.id}`,
      label: s.name,
      count: s.count,
      Icon: CUSTOM_SUBJECT_ICON,
    })),
  ];

  return (
    <nav className="flex flex-col gap-1">
      <button
        type="button"
        onClick={toggleCollapsed}
        className="mb-2 flex items-center justify-center rounded-md p-2 text-on-surface-variant hover:bg-surface hover:text-on-surface"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? (
          <ChevronsRight size={16} strokeWidth={2} aria-hidden />
        ) : (
          <ChevronsLeft size={16} strokeWidth={2} aria-hidden />
        )}
      </button>

      {items.map(({ href, label, count, Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            title={collapsed ? label : undefined}
            className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
              active
                ? "bg-primary text-on-primary"
                : "text-on-surface-variant hover:bg-surface hover:text-on-surface"
            }`}
          >
            <Icon size={16} strokeWidth={2} aria-hidden className="flex-shrink-0" />
            {!collapsed && (
              <span className="flex flex-1 items-center justify-between gap-2 truncate">
                {label}
                <span className={active ? "text-on-primary/70" : "text-on-surface-variant/70"}>
                  {count}
                </span>
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid } from "lucide-react";
import { getSubjectIcon } from "@/lib/subject-icons";

type Subject = { id: string; name: string; slug: string };

export function CurriculumSidebarNav({
  childId,
  subjects,
}: {
  childId: string;
  subjects: Subject[];
}) {
  const pathname = usePathname();
  const basePath = `/children/${childId}/curriculum`;

  const items = [
    { href: basePath, label: "Dashboard", Icon: LayoutGrid, active: pathname === basePath },
    ...subjects.map((s) => ({
      href: `${basePath}/${s.slug}`,
      label: s.name,
      Icon: getSubjectIcon(s.slug),
      active: pathname === `${basePath}/${s.slug}`,
    })),
  ];

  return (
    <nav className="flex flex-col gap-1">
      {items.map(({ href, label, Icon, active }) => (
        <Link
          key={href}
          href={href}
          className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
            active
              ? "bg-primary text-on-primary"
              : "text-on-surface-variant hover:bg-surface hover:text-on-surface"
          }`}
        >
          <Icon size={16} strokeWidth={2} aria-hidden />
          {label}
        </Link>
      ))}
    </nav>
  );
}

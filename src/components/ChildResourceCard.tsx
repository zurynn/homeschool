import { Play, FileText } from "lucide-react";
import { extractYouTubeId } from "@/lib/youtube";
import { YouTubeEmbed } from "@/components/YouTubeEmbed";

type Resource = {
  id: string;
  type: "VIDEO" | "LESSON_PLAN" | "IMAGE";
  title: string;
  description: string | null;
  url: string | null;
  body: string | null;
};

// Shared by /kid/[subject] and /kid/custom/[id] — was duplicated inline in
// both before IMAGE + inline video embedding made that a third near-copy.
export function ChildResourceCard({ resource }: { resource: Resource }) {
  if (resource.type === "VIDEO" && resource.url) {
    const youTubeId = extractYouTubeId(resource.url);
    if (youTubeId) {
      return (
        <div>
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-primary">
            <Play size={13} strokeWidth={2} aria-hidden />
            {resource.title}
          </p>
          <YouTubeEmbed videoId={youTubeId} title={resource.title} />
        </div>
      );
    }
    return (
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
      >
        <Play size={13} strokeWidth={2} aria-hidden />
        {resource.title}
      </a>
    );
  }

  if (resource.type === "IMAGE" && resource.url) {
    return (
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={resource.url} alt={resource.description ?? resource.title} className="rounded-md" />
        <p className="mt-1 text-xs font-semibold text-on-surface">{resource.title}</p>
        {resource.description && (
          <p className="text-xs text-on-surface-variant">{resource.description}</p>
        )}
      </div>
    );
  }

  return (
    <details>
      <summary className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-primary">
        <FileText size={13} strokeWidth={2} aria-hidden />
        {resource.title}
      </summary>
      <p className="mt-1 whitespace-pre-wrap text-xs text-on-surface-variant">{resource.body}</p>
    </details>
  );
}

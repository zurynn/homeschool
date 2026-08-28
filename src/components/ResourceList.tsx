import { removeResource } from "@/lib/curriculum-actions";
import { removeAdminResource } from "@/lib/admin-actions";
import { extractYouTubeId } from "@/lib/youtube";
import { YouTubeEmbed } from "@/components/YouTubeEmbed";

type Resource = {
  id: string;
  type: "VIDEO" | "LESSON_PLAN" | "IMAGE";
  title: string;
  description: string | null;
  url: string | null;
  body: string | null;
  addedByParentId: string | null;
};

const TYPE_LABEL: Record<Resource["type"], string> = {
  VIDEO: "video",
  LESSON_PLAN: "lesson plan",
  IMAGE: "image",
};

export function ResourceList({
  resources,
  currentParentId,
  isAdmin = false,
}: {
  resources: Resource[];
  currentParentId: string;
  isAdmin?: boolean;
}) {
  if (resources.length === 0) {
    return <p className="text-xs text-on-surface-variant">No resources yet.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {resources.map((r) => {
        const youTubeId = r.type === "VIDEO" && r.url ? extractYouTubeId(r.url) : null;

        return (
          <li key={r.id} className="text-xs">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="font-semibold text-on-surface">{r.title}</span>{" "}
                <span className="text-on-surface-variant">
                  ({TYPE_LABEL[r.type]}
                  {r.addedByParentId === null ? ", admin" : ""})
                </span>
              </div>
              {r.addedByParentId === currentParentId && (
                <form action={removeResource.bind(null, r.id)} className="flex-shrink-0">
                  <button
                    type="submit"
                    className="font-semibold text-on-surface-variant underline hover:text-error"
                  >
                    Remove
                  </button>
                </form>
              )}
              {isAdmin && r.addedByParentId === null && (
                <form action={removeAdminResource.bind(null, r.id)} className="flex-shrink-0">
                  <button
                    type="submit"
                    className="font-semibold text-on-surface-variant underline hover:text-error"
                  >
                    Remove
                  </button>
                </form>
              )}
            </div>

            {r.type === "VIDEO" && r.url && (
              <div className="mt-1.5 max-w-xs">
                {youTubeId ? (
                  <YouTubeEmbed videoId={youTubeId} title={r.title} />
                ) : (
                  <a href={r.url} target="_blank" rel="noreferrer" className="text-primary underline">
                    {r.url}
                  </a>
                )}
              </div>
            )}
            {r.type === "LESSON_PLAN" && r.body && (
              <p className="mt-0.5 text-on-surface-variant">{r.body}</p>
            )}
            {r.type === "IMAGE" && r.url && (
              <div className="mt-1.5 max-w-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.url} alt={r.description ?? r.title} className="rounded-md" />
                {r.description && <p className="mt-1 text-on-surface-variant">{r.description}</p>}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

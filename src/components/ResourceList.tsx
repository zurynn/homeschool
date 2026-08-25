import { removeResource } from "@/lib/curriculum-actions";

type Resource = {
  id: string;
  type: "VIDEO" | "LESSON_PLAN";
  title: string;
  url: string | null;
  body: string | null;
  addedByParentId: string | null;
};

export function ResourceList({
  resources,
  currentParentId,
}: {
  resources: Resource[];
  currentParentId: string;
}) {
  if (resources.length === 0) {
    return <p className="text-xs text-slate">No resources yet.</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {resources.map((r) => (
        <li key={r.id} className="flex items-start justify-between gap-3 text-xs">
          <div className="min-w-0">
            <span className="font-semibold text-ink">{r.title}</span>{" "}
            <span className="text-slate">
              ({r.type === "VIDEO" ? "video" : "lesson plan"}
              {r.addedByParentId === null ? ", admin" : ""})
            </span>
            {r.type === "VIDEO" && r.url && (
              <>
                {" — "}
                <a
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-waypoint underline"
                >
                  {r.url}
                </a>
              </>
            )}
            {r.type === "LESSON_PLAN" && r.body && (
              <p className="mt-0.5 text-slate">{r.body}</p>
            )}
          </div>
          {r.addedByParentId === currentParentId && (
            <form action={removeResource.bind(null, r.id)} className="flex-shrink-0">
              <button
                type="submit"
                className="font-semibold text-slate underline hover:text-coral"
              >
                Remove
              </button>
            </form>
          )}
        </li>
      ))}
    </ul>
  );
}

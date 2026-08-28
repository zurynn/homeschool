// Resource.url is free text — a parent or admin could paste any of
// YouTube's URL shapes, or a non-YouTube link entirely. Returns null for
// anything unrecognized so callers can fall back to a plain external link.
export function extractYouTubeId(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, "").replace(/^m\./, "");

  if (host === "youtu.be") {
    return parsed.pathname.slice(1).split("/")[0] || null;
  }

  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (parsed.pathname === "/watch") return parsed.searchParams.get("v");
    if (parsed.pathname.startsWith("/embed/")) return parsed.pathname.slice("/embed/".length);
    if (parsed.pathname.startsWith("/shorts/")) return parsed.pathname.slice("/shorts/".length);
  }

  return null;
}

import { Play } from "lucide-react";
import { extractYouTubeId } from "@/lib/youtube";
import { YouTubeEmbed } from "@/components/YouTubeEmbed";

type VideoResource = { id: string; title: string; url: string | null };

// Native CSS scroll-snap, no carousel library — renders nothing at all
// when there's no video resources to show, rather than an empty shell.
// Non-YouTube URLs still get a slide (a fallback link, not an embed) —
// dropping them silently would make that resource invisible entirely,
// worse than the plain-link behavior every other video render site falls
// back to.
export function VideoCarousel({ videos }: { videos: VideoResource[] }) {
  const withUrl = videos.filter((v): v is VideoResource & { url: string } => !!v.url);
  if (withUrl.length === 0) return null;

  return (
    <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
      {withUrl.map((video) => {
        const youTubeId = extractYouTubeId(video.url);
        return (
          <div key={video.id} className="w-full flex-shrink-0 snap-center">
            <p className="mb-1.5 text-xs font-semibold text-on-surface-variant">{video.title}</p>
            {youTubeId ? (
              <YouTubeEmbed videoId={youTubeId} title={video.title} />
            ) : (
              <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex aspect-video items-center justify-center gap-1.5 rounded-md bg-surface-container text-sm font-semibold text-primary hover:underline"
              >
                <Play size={16} strokeWidth={2} aria-hidden />
                Watch video
              </a>
            )}
          </div>
        );
      })}
    </div>
  );
}

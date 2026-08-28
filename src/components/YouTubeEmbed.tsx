// youtube-nocookie.com is YouTube's privacy-enhanced embed domain — no
// tracking cookies are set until the video is actually played, consistent
// with the landing page's "nothing about your kids for sale" framing.
export function YouTubeEmbed({ videoId, title }: { videoId: string; title: string }) {
  return (
    <div className="aspect-video overflow-hidden rounded-md bg-surface-container">
      <iframe
        className="h-full w-full"
        src={`https://www.youtube-nocookie.com/embed/${videoId}`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        loading="lazy"
      />
    </div>
  );
}

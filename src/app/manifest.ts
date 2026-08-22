import type { MetadataRoute } from "next";

// TODO: replace favicon.ico with proper 192x192 / 512x512 PNG app icons
// before shipping — this is a placeholder so the manifest is installable.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Homeschool",
    short_name: "Homeschool",
    description: "AI-powered homeschooling management system",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#000000",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}

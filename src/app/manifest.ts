import type { MetadataRoute } from "next";

// TODO: replace favicon.ico with proper 192x192 / 512x512 PNG app icons
// before shipping — this is a placeholder so the manifest is installable.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Zurynn Homeschooler",
    short_name: "Zurynn",
    description: "A calmer way to homeschool.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8f9ff",
    theme_color: "#005e9f",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}

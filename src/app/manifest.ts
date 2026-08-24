import type { MetadataRoute } from "next";

// TODO: replace favicon.ico with proper 192x192 / 512x512 PNG app icons
// before shipping — this is a placeholder so the manifest is installable.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Zurynn",
    short_name: "Zurynn",
    description: "Homeschool, mapped out.",
    start_url: "/",
    display: "standalone",
    background_color: "#FBF8F2",
    theme_color: "#232B3B",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tipri AI",
    short_name: "Tipri AI",
    description: "Know your roots. Grow the future.",
    start_url: "/",
    display: "standalone",
    background_color: "#f3f7f4",
    theme_color: "#126b4b",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}

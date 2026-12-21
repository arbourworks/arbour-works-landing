import type { MetadataRoute } from "next";
import { COLOUR } from "@/content/colours";
import { SITE } from "@/content/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.name,
    description: SITE.description,
    start_url: "/",
    display: "browser",
    background_color: COLOUR.ivory,
    theme_color: COLOUR.ivory,
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/brand/arbour-works-512.png", type: "image/png", sizes: "512x512" },
    ],
  };
}

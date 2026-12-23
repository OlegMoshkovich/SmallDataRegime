import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AIR",
    short_name: "AIR",
    description: "Cost Effective. Private. Fully Owned.",
    start_url: "/",
    display: "standalone",
    background_color: "#f9f9f9",
    theme_color: "#020202",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}

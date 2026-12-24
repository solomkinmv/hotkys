import { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hotkys",
    short_name: "Hotkys",
    description:
      "Searchable keyboard shortcut cheat sheets for Mac, Windows, and Linux apps",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ff7033",
    icons: [
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}

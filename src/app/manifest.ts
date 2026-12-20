import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WE RISE VOICES — From Local Voices to Global Impact",
    short_name: "WE RISE VOICES",
    description:
      "Youth-led advocacy, storytelling, and community engagement platform across Borno State and Nigeria — a programme of MBG Dynamic Production Limited.",
    start_url: "/",
    display: "standalone",
    background_color: "#021833",
    theme_color: "#024A86",
    orientation: "portrait-primary",
    categories: ["education", "news", "social"],
    icons: [
      {
        src: "/brand/wrv-emblem-light.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/brand/wrv-emblem-dark.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}

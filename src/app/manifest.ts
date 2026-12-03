import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FARMORA — Freshness You Can Trust",
    short_name: "FARMORA",
    description:
      "Pure food in Bangladesh: mustard oil, desi ghee, Sundarbans honey, khejur gur & aromatic rice. Farm to home with Cash on Delivery.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fffdf7",
    theme_color: "#0f2e1d",
    lang: "en",
    categories: ["shopping", "food"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

import type { MetadataRoute } from "next";

/** "Add to home screen": icons in public/icons/, warm linen background like the app canvas. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rantang",
    short_name: "Rantang",
    description: "Masak apa sekarang? Teman masak harian keluarga dengan si kecil.",
    lang: "id",
    start_url: "/",
    display: "standalone",
    background_color: "#FBF7F0",
    theme_color: "#FBF7F0",
    icons: [
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

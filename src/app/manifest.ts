import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NutriLens AI",
    short_name: "NutriLens",
    description: "Snap an Indian meal and see estimated nutrition.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f3ec",
    theme_color: "#136b3e",
    icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
  };
}

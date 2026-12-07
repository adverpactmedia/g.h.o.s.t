import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "G.H.O.S.T. Meeting Intelligence",
    short_name: "G.H.O.S.T.",
    description: "Turn meetings into structured decisions, owners and follow-ups.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#090909",
    theme_color: "#090909",
    icons: [
      { src: "/ghost-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/ghost-icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/ghost-icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/ghost-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }
    ]
  };
}

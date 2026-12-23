import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UtaNumber · 일본 노래방 검색",
    short_name: "UtaNumber",
    lang: "ko",
    id: "/",
    scope: "/",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f5fb",
    theme_color: "#5032ba",
    icons: [192, 512].map((n) => ({
      src: "/icon-" + n + ".png",
      sizes: n + "x" + n,
      type: "image/png",
      purpose: "any",
    })),
  };
}

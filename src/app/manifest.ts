import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    start_url: "/",
    scope: "/",
    lang: "pt-BR",
    name: "PontoGeo",
    short_name: "PontoGeo",
    description: "Estude Geografia e explore a reserva com o Paco.",
    display: "standalone",
    theme_color: "#5936B4",
    background_color: "#f6f7fc",
    icons: [192, 512].map((size) => ({
      src: `/assets/app/icon-${size}.png`,
      sizes: `${size}x${size}`,
      type: "image/png",
    })),
    shortcuts: [
      { name: "Reserva Geográfica", url: "/reserva" },
      { name: "Perfil do explorador", url: "/perfil" },
      { name: "Trilha de estudos", url: "/trilha" },
    ],
  };
}

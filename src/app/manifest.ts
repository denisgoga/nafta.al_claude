import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "nafta.al: çmimet e karburantit",
    short_name: "nafta.al",
    description: "Çmimi i naftës dhe benzinës sot në çdo stacion në Shqipëri.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#0e7c66",
    lang: "sq",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}

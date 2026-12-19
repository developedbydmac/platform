import { defineConfig } from "astro/config";

// GitHub Pages serves this repo at https://developedbydmac.github.io/platform/
export default defineConfig({
  site: "https://developedbydmac.github.io",
  base: "/platform",
  trailingSlash: "always",
});

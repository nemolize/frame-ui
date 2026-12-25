import { defineConfig } from "cf/config";

// PR previews only; `main` publishes to GitHub Pages (.github/workflows/pages.yml).
export default defineConfig(() => ({
  worker: {
    name: "frame-ui-preview",
    compatibilityDate: "2026-09-27",
    previewUrls: true,
  },
}));

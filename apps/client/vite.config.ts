import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": resolve(__dirname, "src") },
  },
  css: {
    preprocessorOptions: {
      scss: { api: "modern-compiler" },
    },
  },
  server: {
    host: true, // bind to 0.0.0.0 inside Docker
    port: 5173,
  },
  // GitHub Pages sub-path deployment
  base: "/daily-journal-deux/",
  build: {
    outDir: "dist",
  },
});

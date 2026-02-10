import { defineConfig } from "vite";
import path from "path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  base: "/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      components: path.resolve(__dirname, "./src/components"),
      helper: path.resolve(__dirname, "./src/helper"),
      features: path.resolve(__dirname, "./src/features"),
      assets: path.resolve(__dirname, "./src/assets"),
    },
  },
  build: {
    outDir: "build",
    manifest: true,
  },
  envPrefix: "API_",
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
});

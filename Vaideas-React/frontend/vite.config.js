import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";

// Preserve the browser's original Host header for the API origin check.
const proxy = {
  "/api": { target: process.env.API_PROXY_TARGET || "http://127.0.0.1:3000", changeOrigin: false },
};

export default defineConfig({
  plugins: [react()],
  base: "./",
  server: {
    proxy,
    fs: {
      allow: [".", "../node_modules"].map(path => fileURLToPath(new URL(path, import.meta.url))),
    },
  },
  preview: { proxy },
});

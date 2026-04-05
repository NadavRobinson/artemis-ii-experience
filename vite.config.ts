import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:8787",
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) {
            return;
          }

          if (id.includes("three")) {
            return "three-vendor";
          }

          if (id.includes("@react-three")) {
            return "react-three-vendor";
          }

          if (id.includes("framer-motion")) {
            return "motion-vendor";
          }

          return "vendor";
        },
      },
    },
  },
});

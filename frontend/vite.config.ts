import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In production set VITE_API_URL to the deployed backend origin.
// In dev, /api is proxied to the FastAPI server on :8000.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});

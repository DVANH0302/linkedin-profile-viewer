import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // During development, send API requests to Express.
    proxy: { "/api": "http://localhost:3000" },
  },
});

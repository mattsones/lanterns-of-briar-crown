import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  server: process.env.LIAMS_TEST_SERVER ? { watch: null, hmr: false } : {},
  plugins: [react(), tailwindcss()],
});

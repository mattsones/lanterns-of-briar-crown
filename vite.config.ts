import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Review templates have placeholders, and generated installer folders are not app entries.
  optimizeDeps: { entries: ["index.html"] },
  server: process.env.LIAMS_TEST_SERVER
    ? { watch: null, hmr: false }
    : { watch: { ignored: ["**/review-output/**", "**/test-results/**"] } },
  plugins: [react(), tailwindcss()],
});

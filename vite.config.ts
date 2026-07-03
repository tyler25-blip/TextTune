import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // relative base so the built site works under the project-pages subpath
  // (https://<user>.github.io/gradient-reader/) as well as locally.
  base: "./",
  plugins: [react()],
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

// Vite config — https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Development-mode builds emit inline sourcemaps for easier debugging.
  const emitSourcemaps = mode === "development";

  const base = process.env.PUBLIC_URL ? `${process.env.PUBLIC_URL}/` : "/";
  const host = process.env.HOST || "0.0.0.0";
  const port = parseInt(process.env.PORT || "8443");

  return {
    base,

    build: {
      sourcemap: emitSourcemaps ? "inline" : false,
      minify: !emitSourcemaps,

      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: "motion",
                test: /[/\\]node_modules[/\\]gsap[/\\]/,
              },
            ],
          },
        },
      },
    },

    plugins: [react(), tailwindcss()],

    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },

    server: {
      host,
      port,
      strictPort: true,
    },

    preview: {
      host,
      port,
    },
  };
});

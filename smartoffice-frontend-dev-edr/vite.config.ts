import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import fs from "fs";
// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [
      tailwindcss(),
      react(),
      {
        // Copy TinyMCE assets from node_modules to public/tinymce so they are
        // served locally (dev) and included in dist (build), avoiding CDN requests.
        // Always re-sync so stale/partial copies from previous runs are refreshed.
        name: "copy-tinymce-assets",
        buildStart() {
          const src = path.resolve(__dirname, "node_modules/tinymce");
          const dest = path.resolve(__dirname, "public/tinymce");
          if (!fs.existsSync(src)) {
            throw new Error(
              "[copy-tinymce-assets] node_modules/tinymce not found. Run `npm install` first."
            );
          }

          // Some package managers/linkers expose public/tinymce as a symlink
          // to node_modules/tinymce. It is already served in that case, and
          // Node rejects copying a directory onto itself.
          if (
            fs.existsSync(dest) &&
            fs.realpathSync(src) === fs.realpathSync(dest)
          ) {
            return;
          }

          fs.cpSync(src, dest, { recursive: true, force: true });
        },
      },
    ],
    assetsInclude: ["**/*.TTF"],
    build: {
      rollupOptions: {
        external: [
          "file-type",
          "readable-web-to-node-stream",
          "strtok3",
          "token-types",
        ],
        output: {
          entryFileNames: "common-bundle.[hash].js",
          chunkFileNames: "common-bundle-[name].[hash].js",
          assetFileNames: (assetInfo) => {
            const fileName = assetInfo?.names?.[0];
            if (fileName?.endsWith(".css")) {
              return "common-bundle.[hash].css";
            }
            return "assets/[name].[hash][extname]";
          },
          manualChunks: {
            "vendor-react": ["react", "react-dom", "react-router-dom"],
            "vendor-query": ["@tanstack/react-query"],
            // Group ALL Radix UI packages into a single chunk so the browser
            // downloads them once and caches them, instead of fetching one
            // per-component chunk every time a new page opens a dialog/popover.
            "vendor-ui": [
              "@radix-ui/react-accordion",
              "@radix-ui/react-alert-dialog",
              "@radix-ui/react-avatar",
              "@radix-ui/react-checkbox",
              "@radix-ui/react-collapsible",
              "@radix-ui/react-context-menu",
              "@radix-ui/react-dialog",
              "@radix-ui/react-dropdown-menu",
              "@radix-ui/react-hover-card",
              "@radix-ui/react-label",
              "@radix-ui/react-navigation-menu",
              "@radix-ui/react-popover",
              "@radix-ui/react-progress",
              "@radix-ui/react-radio-group",
              "@radix-ui/react-scroll-area",
              "@radix-ui/react-select",
              "@radix-ui/react-separator",
              "@radix-ui/react-slot",
              "@radix-ui/react-switch",
              "@radix-ui/react-tabs",
              "@radix-ui/react-toast",
              "@radix-ui/react-tooltip",
            ],
            "vendor-charts": ["recharts"],
            "vendor-xlsx": ["xlsx"],
            "vendor-i18n": ["i18next", "react-i18next"],
            // PDF tooling is heavy — keep it in its own lazy chunk so it
            // doesn't bloat the main bundle.
            "vendor-pdf": ["pdf-lib", "react-pdf", "react-pdf-html"],
          },
        },
      },
      outDir: "dist",
      assetsDir: "assets",
      sourcemap: false,
      emptyOutDir: true,
      // Strip console.* calls from production bundles
      minify: "esbuild",
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
    server: {
      port: env.DEV_PORT ? Number(env.DEV_PORT) : 5173,
      middlewareMode: false,
      proxy: {
        "/api/etrade": {
          target: "https://etrade.gov.et",
          changeOrigin: true,
          // eTrade's cert chain is incomplete for Node; without this the proxy returns 500.
          secure: false,
          rewrite: (requestPath) =>
            requestPath.replace(/^\/api\/etrade/, "/api"),
          configure: (proxy) => {
            proxy.on("proxyReq", (proxyReq) => {
              proxyReq.setHeader("Referer", "https://etrade.gov.et/");
            });
          },
        },
        "/api/fayda": {
          target: "https://esignet.ida.fayda.et",
          changeOrigin: true,
          secure: false,
          rewrite: (requestPath) =>
            requestPath.replace(/^\/api\/fayda/, ""),
        },
      },
      sourcemapIgnoreList: (sourcePath) => {
        // Ignore source maps for Node.js-only packages
        return sourcePath.includes('readable-web-to-node-stream') ||
               sourcePath.includes('file-type') ||
               sourcePath.includes('strtok3') ||
               sourcePath.includes('token-types');
      },
    },
    optimizeDeps: {
      // Pre-bundle these on dev server startup so the browser fetches them
      // as one cached dependency bundle instead of hitting the network for
      // every individual Radix component file (scroll-area, avatar, progress,
      // collapsible, context-menu, hover-card, etc.) the first time a page
      // mounts a new dialog/dropdown/popover.
      include: [
        "@radix-ui/react-accordion",
        "@radix-ui/react-alert-dialog",
        "@radix-ui/react-avatar",
        "@radix-ui/react-checkbox",
        "@radix-ui/react-collapsible",
        "@radix-ui/react-context-menu",
        "@radix-ui/react-dialog",
        "@radix-ui/react-dropdown-menu",
        "@radix-ui/react-hover-card",
        "@radix-ui/react-label",
        "@radix-ui/react-navigation-menu",
        "@radix-ui/react-popover",
        "@radix-ui/react-progress",
        "@radix-ui/react-radio-group",
        "@radix-ui/react-scroll-area",
        "@radix-ui/react-select",
        "@radix-ui/react-separator",
        "@radix-ui/react-slot",
        "@radix-ui/react-switch",
        "@radix-ui/react-tabs",
        "@radix-ui/react-toast",
        "@radix-ui/react-tooltip",
        "pdf-lib",
        "react-pdf",
        "react-pdf-html",
        "recharts",
        "xlsx",
        "react-joyride",
      ],
      // Exclude file-type and its dependencies from browser bundle - they're server-side only
      exclude: [
        "file-type",
        "readable-web-to-node-stream",
        "strtok3",
        "token-types",
      ],
    },
    esbuild: {
      // Remove all console.* and debugger statements from production builds
      drop: mode === "production" ? ["console", "debugger"] : [],
    },
    define: {
      global: {},
    },
  };
});

import path from "path"
import tailwindcss from "@tailwindcss/vite"
import { reactRouter } from "@react-router/dev/vite"
import { defineConfig } from "vite"
import { publicPaths } from "./src/data/publicRoutes"

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    reactRouter(),
    tailwindcss(),
    {
      name: "bitacory-static-preview",
      enforce: "post",
      config(_config, { isPreview }) {
        if (isPreview) return { appType: "mpa" }
      },
      configurePreviewServer(server) {
        server.middlewares.use((request, response, next) => {
          const { pathname, search } = new URL(request.url ?? "/", "http://localhost")
          const page = pathname.replace(/\/$/, "") || "/"
          if (/^\/(app|auth)(\/|$)/.test(page)) {
            response.setHeader("X-Robots-Tag", "noindex")
            request.url = `/__spa-fallback.html${search}`
          } else if (page !== "/" && publicPaths.includes(page)) {
            request.url = `${page}/index.html${search}`
          }
          next()
        })
      },
    },
  ],
  define: {
    "import.meta.env.VITE_BITACORY_DEPLOY_ENV": JSON.stringify(process.env.VERCEL_ENV ?? "local"),
  },
  resolve: {
    alias: {
      "@/convex": path.resolve(__dirname, "./convex"),
      "@": path.resolve(__dirname, "./src"),
    },
  },
})

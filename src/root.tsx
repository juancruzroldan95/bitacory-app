import type { ReactNode } from "react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useRouteError } from "react-router";
import { Toaster } from "sonner";
import { convexConfig } from "@/config";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./index.css";

const convex = new ConvexReactClient(convexConfig.url);

export const meta = () => [
  { title: "Bitacory" },
  { name: "robots", content: "noindex" },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-AR">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
        <meta name="theme-color" content="#005f5a" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=teal" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=teal" />
        <link rel="manifest" href="/manifest.webmanifest?v=teal" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="Bitacory" />
        <Meta />
        <Links />
      </head>
      <body className="antialiased">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export function HydrateFallback() {
  return <p className="p-6 text-sm text-muted-foreground" role="status">Cargando Bitacory…</p>;
}

export function ErrorBoundary() {
  const error = useRouteError();
  const missing = isRouteErrorResponse(error) && error.status === 404;

  return (
    <main className="mx-auto max-w-xl space-y-4 p-8">
      <h1 className="font-heading text-2xl">{missing ? "Página no encontrada" : "No se pudo cargar la página"}</h1>
      <a className="underline" href="/">Volver al inicio</a>
    </main>
  );
}

export default function Root() {
  return (
    <ConvexAuthProvider client={convex}>
      <ThemeProvider defaultTheme="system" storageKey="bitacory-theme">
        <TooltipProvider>
          <Outlet />
          <Toaster richColors />
        </TooltipProvider>
      </ThemeProvider>
    </ConvexAuthProvider>
  );
}

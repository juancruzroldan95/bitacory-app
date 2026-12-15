import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLocation } from "react-router";
import { Button } from "@/components/ui/button";
import {
  measurementEnabled,
  measurePublicPage,
  readConsent,
  saveConsent,
  subscribeToConsent,
} from "@/utils/measurement";

export function MeasurementPreferences() {
  const { pathname, search } = useLocation();
  const consent = useSyncExternalStore(subscribeToConsent, readConsent, () => null);
  const [editing, setEditing] = useState(false);
  const lastPage = useRef<string | null>(null);
  const showPreferences = editing || consent === "pending";

  useEffect(() => {
    if (consent !== "granted") {
      lastPage.current = null;
      return;
    }
    if (lastPage.current === pathname) return;
    lastPage.current = pathname;
    measurePublicPage(pathname, search);
  }, [consent, pathname, search]);

  if (!measurementEnabled || consent === null) return null;

  function choose(value: "granted" | "denied") {
    saveConsent(value);
    setEditing(false);
  }

  return (
    <>
      <button
        type="button"
        className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
        aria-expanded={showPreferences}
        onClick={() => setEditing(!editing)}
      >
        Preferencias de medición
      </button>
      {showPreferences && (
        <section
          aria-labelledby="measurement-title"
          className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 rounded-2xl border bg-background p-4 text-foreground shadow-lg sm:left-auto sm:right-4 sm:max-w-sm"
        >
          <h2 id="measurement-title" className="font-semibold">Medición de visitas y campañas</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Si aceptás, usamos Google Analytics y Google Ads para saber qué campañas llevan a un inicio de sesión.
            Podés cambiar tu elección desde el pie de página.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" onClick={() => choose("granted")}>Aceptar medición</Button>
            <Button type="button" variant="outline" onClick={() => choose("denied")}>Rechazar</Button>
          </div>
        </section>
      )}
    </>
  );
}

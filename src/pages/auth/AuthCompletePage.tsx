import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router";
import useAuth from "@/hooks/useAuth";
import { loginDestination } from "@/utils/loginDestination";
import { consumePendingLogin, measureLogin } from "@/utils/measurement";

export default function AuthCompletePage() {
  const { isAuthenticated, isInitialized } = useAuth();
  const [params] = useSearchParams();
  const destination = loginDestination(params.get("next"));
  const returnedFromOAuth = params.has("code");
  const finishing = useRef(false);

  useEffect(() => {
    if (!isInitialized || finishing.current) return;
    finishing.current = true;
    const pending = consumePendingLogin();

    if (!isAuthenticated) {
      window.location.replace("/auth/login");
      return;
    }

    if (pending && returnedFromOAuth) {
      window.history.replaceState(window.history.state, "", "/auth/complete");
      void measureLogin().finally(() => window.location.replace(destination));
    } else {
      window.location.replace(destination);
    }
  }, [destination, isAuthenticated, isInitialized, returnedFromOAuth]);

  return (
    <main className="p-6 text-sm text-muted-foreground">
      <p role="status">Estamos confirmando tu sesión…</p>
    </main>
  );
}

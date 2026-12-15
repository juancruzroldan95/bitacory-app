const localOrigin = "https://bitacory.invalid";

export function loginDestination(value: string | null) {
  if (!value?.startsWith("/")) return "/app";

  try {
    const url = new URL(value, localOrigin);
    if (url.origin === localOrigin && (url.pathname === "/app" || url.pathname.startsWith("/app/"))) {
      return url.pathname + url.search + url.hash;
    }
  } catch {
    return "/app";
  }
  return "/app";
}

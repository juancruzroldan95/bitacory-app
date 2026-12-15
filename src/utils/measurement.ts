type Consent = "pending" | "granted" | "denied";
type GoogleTag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GoogleTag;
  }
}

const consentKey = "bitacory-measurement-consent";
const consentChangeEvent = "bitacory-measurement-consent-change";
const pendingLoginKey = "bitacory-pending-login-measurement";
const loginLifetimeMs = 30 * 60 * 1000;
const campaignKeys = [
  "utm_source", "utm_medium", "utm_campaign", "utm_id", "utm_content", "utm_term",
  "gclid", "gbraid", "wbraid",
];

const configuredId = import.meta.env.VITE_BITACORY_DEPLOY_ENV === "production"
  ? import.meta.env.VITE_GA4_MEASUREMENT_ID
  : import.meta.env.VITE_GA4_PREVIEW_MEASUREMENT_ID;

export const measurementEnabled = typeof configuredId === "string" && /^G-[A-Z0-9]+$/.test(configuredId);

let consentInMemory: Consent = "pending";

export function readConsent(): Consent {
  try {
    const stored = window.localStorage.getItem(consentKey);
    return stored === "granted" || stored === "denied" ? stored : consentInMemory;
  } catch {
    return consentInMemory;
  }
}

export function subscribeToConsent(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(consentChangeEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(consentChangeEvent, listener);
  };
}

export function saveConsent(consent: Exclude<Consent, "pending">) {
  consentInMemory = consent;
  try {
    window.localStorage.setItem(consentKey, consent);
  } catch {
    // The choice still applies to this document if storage is unavailable.
  }
  window.dispatchEvent(new Event(consentChangeEvent));

  if (consent === "denied" && window.gtag) {
    window.gtag("consent", "update", consentSettings("denied"));
    window.location.reload();
  }
}

function consentSettings(state: "denied" | "granted") {
  return {
    analytics_storage: state,
    ad_storage: state,
    ad_user_data: state,
    ad_personalization: "denied",
  };
}

function campaignLocation(origin: string, pathname: string, search: string) {
  const result = new URL(pathname, origin);
  const incoming = new URLSearchParams(search);
  for (const key of campaignKeys) {
    const value = incoming.get(key);
    if (value && /^[\p{L}\p{N}._~ -]{1,128}$/u.test(value)) {
      result.searchParams.set(key, value);
    }
  }
  return result.href;
}

function loadGoogleTag(pageLocation: string, pageReferrer: string) {
  if (!measurementEnabled || readConsent() !== "granted") return null;
  if (window.gtag) return window.gtag;

  const queue = (window.dataLayer ??= []);
  const tag: GoogleTag = function () {
    // Google tag expects the array-like arguments object used by its standard snippet.
    // eslint-disable-next-line prefer-rest-params
    queue.push(arguments);
  };
  window.gtag = tag;
  tag("consent", "default", consentSettings("denied"));
  tag("consent", "update", consentSettings("granted"));
  tag("js", new Date());
  tag("config", configuredId, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    ...(import.meta.env.VITE_BITACORY_DEPLOY_ENV === "production" ? {} : { debug_mode: true }),
    page_location: pageLocation,
    page_referrer: pageReferrer,
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${configuredId}`;
  document.head.appendChild(script);
  return tag;
}

function publicReferrer() {
  try {
    const referrer = new URL(document.referrer);
    return referrer.protocol === "https:" || referrer.protocol === "http:" ? referrer.origin : "";
  } catch {
    return "";
  }
}

export function measurePublicPage(pathname: string, search: string) {
  const pageLocation = campaignLocation(window.location.origin, pathname, search);
  const pageReferrer = publicReferrer();
  const tag = loadGoogleTag(pageLocation, pageReferrer);
  tag?.("set", { page_location: pageLocation, page_referrer: pageReferrer });
  tag?.("event", "page_view", {
    page_location: pageLocation,
    page_referrer: pageReferrer,
    page_title: document.title,
  });
}

export function markPendingLogin() {
  if (!measurementEnabled || readConsent() !== "granted") return;
  try {
    window.sessionStorage.setItem(pendingLoginKey, String(Date.now()));
  } catch {
    // Login works without session storage.
  }
}

export function consumePendingLogin() {
  try {
    const pending = window.sessionStorage.getItem(pendingLoginKey);
    window.sessionStorage.removeItem(pendingLoginKey);
    const elapsed = Date.now() - Number(pending);
    return pending !== null && elapsed >= 0 && elapsed < loginLifetimeMs;
  } catch {
    return false;
  }
}

export function measureLogin(): Promise<void> {
  const pageLocation = new URL("/auth/complete", window.location.origin).href;
  const tag = loadGoogleTag(pageLocation, "");
  if (!tag) return Promise.resolve();

  return new Promise((resolve) => {
    const fallback = window.setTimeout(resolve, 1000);
    tag("event", "login", {
      method: "google",
      page_location: pageLocation,
      page_referrer: "",
      ignore_referrer: true,
      event_callback: () => {
        window.clearTimeout(fallback);
        resolve();
      },
      event_timeout: 1000,
    });
  });
}

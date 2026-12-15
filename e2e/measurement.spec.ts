import { expect, test, type BrowserContext } from "@playwright/test";

const timestamp = "AAAAAAAAAAA=";

function testToken() {
  const iat = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(JSON.stringify({ iat, exp: iat + 3600 })).toString("base64url");
  return `e30.${payload}.fixture`;
}

async function mockConvex(context: BrowserContext, baseURL: string, cancelled = false) {
  await context.routeWebSocket("wss://bitacory-test.convex.cloud/**", (socket) => {
    let version = { querySet: 0, identity: 0, ts: timestamp };

    socket.onMessage((wire) => {
      const message = JSON.parse(wire.toString());
      if (message.type === "Authenticate" || message.type === "ModifyQuerySet") {
        const modifications = message.type === "ModifyQuerySet"
          ? message.modifications.filter((query: { type: string }) => query.type === "Add").map(
              ({ queryId, udfPath }: { queryId: number; udfPath: string }) => ({
                type: "QueryUpdated", queryId, value: udfPath.endsWith(":list") ? [] : null,
                logLines: [], journal: null,
              }),
            )
          : [];
        const endVersion = {
          ...version,
          ...(message.type === "Authenticate" ? { identity: message.baseVersion + 1 } : { querySet: message.newVersion }),
        };
        socket.send(JSON.stringify({ type: "Transition", startVersion: version, endVersion, modifications }));
        version = endVersion;
      }

      if (message.type === "Action" && message.udfPath === "auth:signIn") {
        const { provider, params } = message.args[0];
        const result = provider === "google"
          ? { verifier: "fixture-verifier", redirect: new URL(`${params.redirectTo}&code=fixture`, baseURL).href }
          : { tokens: cancelled ? null : { token: testToken(), refreshToken: "fixture-refresh" } };

        socket.send(JSON.stringify({
          type: "ActionResponse", requestId: message.requestId, success: true, result, logLines: [],
        }));
      }
    });
  });
}

async function captureEvents(context: BrowserContext) {
  const events: { name: string; parameters: Record<string, unknown> }[] = [];
  await context.exposeBinding("recordMeasurement", (_, name: string, parameters: Record<string, unknown>) => {
    events.push({ name, parameters });
  });
  await context.route("https://www.googletagmanager.com/gtag/js?*", (route) => route.fulfill({
    contentType: "application/javascript",
    body: `
      const queue = window.dataLayer;
      const push = queue.push.bind(queue);
      function receive(entry) {
        const [command, name, details] = entry;
        if (command !== "event") return;
        const { event_callback, ...parameters } = details;
        Promise.resolve(window.recordMeasurement(name, parameters)).then(() => event_callback?.());
      }
      queue.forEach(receive);
      queue.push = (...items) => { items.forEach(receive); return push(...items); };
    `,
  }));
  return events;
}

test("consent gates the tag and opting out stays effective after a reload", async ({ context, page }) => {
  const tags: string[] = [];
  context.on("request", (request) => {
    if (request.url().includes("www.googletagmanager.com/gtag/js")) tags.push(request.url());
  });
  await captureEvents(context);
  await page.goto("/?utm_source=preview");
  await page.getByRole("button", { name: "Rechazar" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Preferencias de medición" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Aceptar medición" })).toBeHidden();
  expect(tags).toEqual([]);
});

test("measures the public visit and exactly one confirmed Google login", async ({ baseURL, context, page }) => {
  const events = await captureEvents(context);
  await mockConvex(context, baseURL!);
  await page.goto("/?utm_source=preview&utm_campaign=static-site&email=excluded");
  await page.getByRole("button", { name: "Aceptar medición" }).click();
  await expect.poll(() => events.map(({ name }) => name)).toEqual(["page_view"]);
  expect(events[0].parameters.page_location).toContain("utm_campaign=static-site");
  expect(events[0].parameters.page_location).not.toContain("email=");

  await page.getByRole("link", { name: "Iniciar sesión" }).first().click();
  await page.getByRole("button", { name: "Continuar con Google" }).click();
  await page.waitForURL("**/app/notes");
  await expect.poll(() => events.map(({ name }) => name)).toEqual(["page_view", "login"]);
  expect(events[1].parameters).toMatchObject({
    method: "google",
    page_location: `${baseURL}/auth/complete`,
  });
  await expect(page.locator('script[src*="googletagmanager.com"]')).toHaveCount(0);
  await page.reload();
  await page.waitForURL("**/app/notes");
  await expect(page.getByRole("heading", { name: "Tus Notas" })).toBeVisible();
  await page.goto("/auth/complete");
  await page.waitForURL("**/app/notes");
  expect(events.map(({ name }) => name)).toEqual(["page_view", "login"]);
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Ir a mi espacio" }).first()).toBeVisible();
});

test("a cancelled login sends no conversion", async ({ baseURL, context, page }) => {
  const events = await captureEvents(context);
  await mockConvex(context, baseURL!, true);
  await page.goto("/");
  await page.getByRole("button", { name: "Aceptar medición" }).click();
  await expect.poll(() => events.map(({ name }) => name)).toEqual(["page_view"]);
  await page.getByRole("link", { name: "Iniciar sesión" }).first().click();
  const callbackRequest = page.waitForRequest((request) => new URL(request.url()).pathname === "/auth/complete");
  await page.getByRole("button", { name: "Continuar con Google" }).click();
  await callbackRequest;
  await page.waitForURL("**/auth/login");
  await expect(page.getByRole("button", { name: "Continuar con Google" })).toBeVisible();
  expect(events.map(({ name }) => name)).toEqual(["page_view"]);
});

test("a blocked measurement tag leaves successful login available", async ({ baseURL, context, page }) => {
  await mockConvex(context, baseURL!);
  await context.route("https://www.googletagmanager.com/gtag/js?*", (route) => route.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Aceptar medición" }).click();
  await page.getByRole("link", { name: "Iniciar sesión" }).first().click();
  await page.getByRole("button", { name: "Continuar con Google" }).click();
  await page.waitForURL("**/app/notes");
  await expect(page.getByRole("heading", { name: "Tus Notas" })).toBeVisible();
});

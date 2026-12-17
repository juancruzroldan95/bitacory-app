import { expect, test, type BrowserContext } from "@playwright/test";

const timestamp = "AAAAAAAAAAA=";

function testToken() {
  const iat = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(JSON.stringify({ iat, exp: iat + 3600 })).toString("base64url");
  return `e30.${payload}.fixture`;
}

async function mockConvex(context: BrowserContext, baseURL: string, cancelled = false, withHabit = false) {
  const answers: { id: string; day: string; kind: string; prompt: string; updated: number }[] = [];
  const goal = {
    _id: "fixture-goal", _creationTime: 1, userId: "fixture-user", title: "Recuperar mis mañanas",
    status: "in_progress", milestones: [], createdAt: 1, updatedAt: 1, habit: "No abrir redes antes del desayuno",
  };
  let recorded: boolean | null = null;
  const habitValue = () => ({
    today: recorded, current: { done: recorded === true ? 1 : 0, total: recorded === null ? 0 : 1 },
    review: { start: "2026-12-07", end: "2026-12-13", done: 4, total: 6,
      question: "¿Qué fue distinto los días en que lo hiciste?", noteId: null },
  });
  await context.routeWebSocket("wss://bitacory-test.convex.cloud/**", (socket) => {
    let habitQuery: number | undefined;
    let answerQuery: number | undefined;
    let version = { querySet: 0, identity: 0, ts: timestamp };

    socket.onMessage((wire) => {
      const message = JSON.parse(wire.toString());
      if (message.type === "Authenticate" || message.type === "ModifyQuerySet") {
        const modifications =
          message.type === "ModifyQuerySet"
            ? message.modifications
                .filter((query: { type: string }) => query.type === "Add")
                .map(({ queryId, udfPath }: { queryId: number; udfPath: string }) => {
                  if (udfPath.endsWith(":answers")) answerQuery = queryId;
                  if (udfPath === "functions/habits:overview") habitQuery = queryId;
                  return {
                    type: "QueryUpdated",
                    queryId,
                    value:
                      withHabit && udfPath === "functions/goals:list" ? [goal]
                        : withHabit && udfPath === "functions/goals:get" ? goal
                        : withHabit && udfPath === "functions/habits:overview" ? habitValue()
                        : withHabit && udfPath === "functions/notes:get" ? {
                          _id: "fixture-review", _creationTime: 1, userId: "fixture-user", goalId: goal._id,
                          title: "Revisión semanal · No abrir redes antes del desayuno", body: "Lo hice 4 de los 6 días que registré.",
                          updatedAt: 1,
                        }
                        : udfPath === "functions/mcp:status"
                        ? { endpoint: null, expiresAt: null }
                        : udfPath.endsWith(":answers") || udfPath.endsWith(":history")
                          ? { page: udfPath.endsWith(":answers") ? answers : [], isDone: true, continueCursor: "" }
                          : udfPath.endsWith(":list") || udfPath.endsWith(":month") || udfPath.endsWith(":replies")
                            ? []
                            : null,
                    logLines: [],
                    journal: null,
                  };
                })
            : [];
        const endVersion = {
          ...version,
          ...(message.type === "Authenticate"
            ? { identity: message.baseVersion + 1 }
            : { querySet: message.newVersion }),
        };
        socket.send(JSON.stringify({ type: "Transition", startVersion: version, endVersion, modifications }));
        version = endVersion;
      }

      if (message.type === "Mutation" && message.udfPath === "functions/journal:saveAnswer") {
        const { target, day } = message.args[0];
        answers.push({ ...target, day, id: "fixture-answer", updated: Date.now() });
        const ts = Buffer.from(new BigUint64Array([BigInt(message.requestId + 1)]).buffer).toString("base64");
        socket.send(
          JSON.stringify({
            type: "MutationResponse",
            requestId: message.requestId,
            success: true,
            result: "fixture-answer",
            ts,
            logLines: [],
          }),
        );
        const endVersion = { ...version, ts };
        socket.send(
          JSON.stringify({
            type: "Transition",
            startVersion: version,
            endVersion,
            modifications: [
              {
                type: "QueryUpdated",
                queryId: answerQuery,
                value: { page: answers, isDone: true, continueCursor: "" },
                logLines: [],
                journal: null,
              },
            ],
          }),
        );
        version = endVersion;
      }
      if (message.type === "Mutation" && withHabit && message.udfPath.startsWith("functions/habits:")) {
        const marking = message.udfPath.endsWith(":recordToday");
        if (marking) recorded = message.args[0].done;
        const ts = Buffer.from(new BigUint64Array([BigInt(message.requestId + 1)]).buffer).toString("base64");
        socket.send(JSON.stringify({
          type: "MutationResponse", requestId: message.requestId, success: true,
          result: marking ? null : "fixture-review", ts, logLines: [],
        }));
        const endVersion = { ...version, ts };
        socket.send(JSON.stringify({
          type: "Transition", startVersion: version, endVersion,
          modifications: marking ? [{
            type: "QueryUpdated", queryId: habitQuery, value: habitValue(), logLines: [], journal: null,
          }] : [],
        }));
        version = endVersion;
      }
      if (message.type === "Action" && message.udfPath === "auth:signIn") {
        const { provider, params } = message.args[0];
        const result =
          provider === "google"
            ? {
                verifier: "fixture-verifier",
                redirect: new URL(`${params.redirectTo}&code=fixture`, baseURL).href,
              }
            : { tokens: cancelled ? null : { token: testToken(), refreshToken: "fixture-refresh" } };

        socket.send(
          JSON.stringify({
            type: "ActionResponse",
            requestId: message.requestId,
            success: true,
            result,
            logLines: [],
          }),
        );
      }
    });
  });
}

async function captureEvents(context: BrowserContext) {
  const events: { name: string; parameters: Record<string, unknown> }[] = [];
  await context.exposeBinding("recordMeasurement", (_, name: string, parameters: Record<string, unknown>) => {
    events.push({ name, parameters });
  });
  await context.route("https://www.googletagmanager.com/gtag/js?*", (route) =>
    route.fulfill({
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
    }),
  );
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
  await page.waitForURL("**/app/today");
  await expect.poll(() => events.map(({ name }) => name)).toEqual(["page_view", "login"]);
  expect(events[1].parameters).toMatchObject({
    method: "google",
    page_location: `${baseURL}/auth/complete`,
  });
  await expect(page.locator('script[src*="googletagmanager.com"]')).toHaveCount(0);
  await page.reload();
  await page.waitForURL("**/app/today");
  await expect(page.getByRole("heading", { name: "Hoy", exact: true })).toBeVisible();
  await page.goto("/auth/complete");
  await page.waitForURL("**/app/today");
  expect(events.map(({ name }) => name)).toEqual(["page_view", "login"]);
  await page.goto("/");
  const space = page.locator("header").getByRole("link", { name: "Ir a mi espacio" });
  await expect(space).toHaveAttribute("href", "/app/today");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Abrir menú" }).click();
  await space.click();
  await page.waitForURL("**/app/today");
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
  await page.waitForURL("**/app/today");
  await expect(page.getByRole("heading", { name: "Hoy", exact: true })).toBeVisible();
});

test("Hoy starts with a daily prompt and offers mood, journeys and templates", async ({
  context,
  page,
  baseURL,
}, testInfo) => {
  await mockConvex(context, baseURL!);
  await page.goto("/auth/login");
  await page.getByRole("button", { name: "Continuar con Google" }).click();
  await page.waitForURL("**/app/today");
  await expect(page.getByRole("heading", { name: "Tu calendario" })).toBeVisible();
  const prompt = page.locator("h2[aria-live]");
  const initial = await prompt.innerText();
  for (const [width, height, colorScheme] of [
    [1366, 900, "light"],
    [375, 812, "dark"],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme });
    await expect(page.getByRole("button", { name: "Responder", exact: true })).toBeInViewport();
    await expect(page.locator("[data-mobile-nav]")).toHaveCount(width === 375 ? 1 : 0);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ animations: "disabled", path: testInfo.outputPath("today-" + width + ".png") });
    expect(await page.locator("main").evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  await page.getByRole("button", { name: "Otra pregunta" }).click();
  await expect(prompt).not.toHaveText(initial);
  const chosen = await prompt.innerText();
  await page.getByRole("button", { name: "Responder", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText(chosen);
  await page.getByRole("textbox", { name: "Tu respuesta" }).fill("Un rato de lectura.");
  await page.getByRole("button", { name: "Guardar respuesta" }).click();
  await expect(prompt).toHaveText(chosen);
  await expect(page.getByText("Mis respuestas (1)")).toBeVisible();
  await expect(page.getByRole("button", { name: "Leer mi respuesta" })).toBeVisible();
  await page.getByRole("button", { name: "Elegir respuestas" }).click();
  const generate = page.getByRole("button", { name: "Generar reflexión con IA" });
  await expect(generate).toBeDisabled();
  await page.getByRole("checkbox").check();
  await expect(generate).toBeEnabled();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Bien", exact: true }).click();
  await page.getByRole("button", { name: "Familia" }).click();
  await expect(page.getByRole("button", { name: "Familia" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Cancelar" }).click();
  await page.getByRole("button", { name: "Ver todos" }).click();
  await page.getByRole("button", { name: /Cultivar la gratitud/ }).click();
  await expect(page.getByText("Día 1 de 14")).toBeVisible();
  await page.getByRole("button", { name: "Mes anterior" }).click();
  await expect(page.getByRole("button", { name: "Mes siguiente" })).toBeEnabled();
  await page.getByRole("link", { name: "Notas", exact: true }).click();
  await expect(page.getByText("Todavía no tenés notas")).toBeVisible();
  await page.getByRole("button", { name: "Nueva nota" }).click();
  await page.getByRole("button", { name: /Carta a mi yo del futuro/ }).click();
  await expect(page.getByRole("button", { name: "Escribir mi carta" })).toBeDisabled();
});

test("journal disclosures, motion settings and help work in both navigation layouts", async ({
  context,
  page,
  baseURL,
}) => {
  test.setTimeout(90000);
  await mockConvex(context, baseURL!);
  await page.goto("/auth/login");
  await page.getByRole("button", { name: "Continuar con Google" }).click();
  await page.waitForURL("**/app/today");
  const sun = page.getByRole("link", { name: "Hoy", exact: true });
  const glyph = sun.locator("svg");
  await expect(page.getByRole("link", { name: "Cómo funciona" })).toHaveCount(0);
  await sun.hover();
  await expect.poll(() => glyph.evaluate((e) => getComputedStyle(e).rotate)).toBe("36deg");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => glyph.evaluate((e) => getComputedStyle(e).rotate)).toBe("none");
  for (const label of [/Mis respuestas/, /Ver las preguntas/]) {
    const trigger = page.getByRole("button", { name: label });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const panel = page.locator(".journal-disclosure[data-state=open]");
    await expect(panel).toBeVisible();
    await expect(panel).toHaveCSS("transition-duration", "0s");
    await page.keyboard.press("Space");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const label of [/Mis respuestas/, /Ver las preguntas/]) {
    const trigger = page.getByRole("button", { name: label });
    await trigger.click();
    const heights = await trigger.evaluate(async (button) => {
      const panel = document.getElementById(button.getAttribute("aria-controls")!)!;
      const settle = () => Promise.all(panel.getAnimations().map((animation) => animation.finished));
      await settle();
      const full = panel.offsetHeight;
      button.click();
      await new Promise(requestAnimationFrame);
      for (const animation of panel.getAnimations()) {
        animation.currentTime = Number(animation.effect!.getTiming().duration) / 2;
      }
      const halfway = panel.offsetHeight;
      await settle();
      return { full, halfway, closed: panel.offsetHeight };
    });
    expect(heights.halfway).toBeGreaterThan(0);
    expect(heights.halfway).toBeLessThan(heights.full);
    expect(heights.closed).toBe(0);
  }
  for (const width of [1280, 375]) {
    await page.setViewportSize({ width, height: 820 });
    await page.getByRole("button", { name: width === 375 ? /^Más$/ : /Usuario/ }).click();
    await page.getByRole("menuitem", { name: "Configuración" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("tab", { name: "Conexiones" }).click();
    await expect(dialog.getByText("Conectá Codex con Bitacory")).toBeVisible();
    await dialog.getByRole("link", { name: "Cómo funciona" }).click();
    await expect(page.getByRole("heading", { name: "Cómo funciona", exact: true })).toBeVisible();
    await expect(dialog).toHaveCount(0);
    await sun.click();
  }
});

test("Objetivos lets you mark a daily habit and turn its weekly review into a note", async ({ context, page, baseURL }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockConvex(context, baseURL!, false, true);
  await page.goto("/auth/login");
  await page.getByRole("button", { name: "Continuar con Google" }).click();
  await page.waitForURL("**/app/today");
  await page.goto("/app/goals");
  const habit = page.getByRole("region", { name: "Hábito del objetivo" });
  await expect(habit.getByText("No abrir redes antes del desayuno")).toBeVisible();
  const yes = habit.getByRole("button", { name: "Lo hice", exact: true });
  const no = habit.getByRole("button", { name: "No lo hice", exact: true });
  await yes.click();
  await expect(yes).toHaveAttribute("aria-pressed", "true");
  await no.click();
  await expect(no).toHaveAttribute("aria-pressed", "true");
  await expect(habit.getByText("Lo hiciste 4 de 6 días registrados.")).toBeVisible();
  await habit.getByRole("button", { name: "Guardar como nota" }).click();
  await page.waitForURL("**/app/notes/fixture-review");
});

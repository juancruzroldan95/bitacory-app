import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { expect, test } from "vitest";
import { makeT } from "../../testUtils";
import { api } from "../_generated/api";
import { hashMcpKey } from "../mcpKey";

const mcpApi = api.functions.mcp;
const endpoint = new URL("https://test.convex.site/mcp");

function authHeaders(key: string) {
  return { Authorization: `Bearer ${key}` };
}

test("a real MCP client can create notes and goals only for the key owner", async () => {
  const t = makeT();
  const aliceId = await t.run((ctx) => ctx.db.insert("users", {}));
  const bobId = await t.run((ctx) => ctx.db.insert("users", {}));
  const alice = t.withIdentity({ subject: aliceId });
  const bob = t.withIdentity({ subject: bobId });
  const key = await alice.action(mcpApi.issueKey, {});
  const transport = new StreamableHTTPClientTransport(endpoint, {
    requestInit: { headers: authHeaders(key) },
    fetch: (input, init) => t.fetch(new URL(String(input)).pathname, init),
  });

  const client = new Client({ name: "bitacory-test", version: "1.0.0" });
  await client.connect(transport);
  try {
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name)).toEqual(["create_note", "create_goal"]);

    expect(await client.callTool({
      name: "create_note", arguments: { title: "   ", body: "Prueba" },
    })).toMatchObject({ isError: true });

    const result = await client.callTool({
      name: "create_note",
      arguments: { title: "Reflexión de prueba", body: "## Lo conversado\n\n- Practicar", tags: ["terapia"] },
    });
    const notes = await alice.query(api.functions.notes.list, {});
    expect(notes).toMatchObject([{ title: "Reflexión de prueba", body: "## Lo conversado\n\n- Practicar", tags: ["terapia"] }]);
    expect(result).toMatchObject({ structuredContent: { id: notes[0]._id } });
    expect(await bob.query(api.functions.notes.list, {})).toEqual([]);

    const goal = await client.callTool({
      name: "create_goal",
      arguments: { title: "Retomar la lectura", milestones: ["Elegir un libro"], targetDate: "2027-01-15" },
    });
    const goals = await alice.query(api.functions.goals.list, {});
    expect(goals).toMatchObject([{
      title: "Retomar la lectura",
      targetDate: "2027-01-15",
      status: "in_progress",
      milestones: [{ title: "Elegir un libro", completed: false }],
    }]);
    expect(goal).toMatchObject({ structuredContent: { id: goals[0]._id } });
    expect(await bob.query(api.functions.goals.list, {})).toEqual([]);
  } finally {
    await client.close();
  }
});

test("the endpoint rejects missing, replaced, revoked and expired keys and browser origins", async () => {
  const t = makeT();
  const userId = await t.run((ctx) => ctx.db.insert("users", {}));
  const user = t.withIdentity({ subject: userId });

  await expect(t.action(mcpApi.issueKey, {})).rejects.toThrow("Not authenticated");
  await expect(t.mutation(mcpApi.revokeKey, {})).rejects.toThrow("Not authenticated");
  expect((await t.fetch("/mcp")).status).toBe(401);

  const previous = await user.action(mcpApi.issueKey, {});
  const current = await user.action(mcpApi.issueKey, {});
  expect((await t.fetch("/mcp", { headers: authHeaders(previous) })).status).toBe(401);
  expect((await t.fetch("/mcp", { headers: authHeaders(current) })).status).toBe(405);
  expect((await t.fetch("/mcp", {
    headers: { ...authHeaders(current), Origin: "https://example.com" },
  })).status).toBe(403);

  const stored = await t.run((ctx) => ctx.db.query("mcpKeys").unique());
  expect(stored?.keyHash).toBe(await hashMcpKey(current));

  await user.mutation(mcpApi.revokeKey, {});
  expect((await t.fetch("/mcp", { headers: authHeaders(current) })).status).toBe(401);

  const expired = await user.action(mcpApi.issueKey, {});
  await t.run(async (ctx) => {
    const row = await ctx.db.query("mcpKeys").first();
    if (!row) throw new Error("Missing test key");
    await ctx.db.patch(row._id, { expiresAt: Date.now() - 1 });
  });
  expect((await t.fetch("/mcp", { headers: authHeaders(expired) })).status).toBe(401);
});

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { internal } from "./_generated/api";
import { httpAction } from "./_generated/server";
import { hashMcpKey, readMcpKey } from "./mcpKey";

const createAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: false,
};
const title = z.string().trim().min(1).max(200);

function creationResult(id: string | null, message: string) {
  if (!id) {
    return {
      isError: true,
      content: [{ type: "text" as const, text: "La clave de Bitacory ya no está activa." }],
    };
  }

  return {
    content: [{ type: "text" as const, text: message }],
    structuredContent: { id },
  };
}

export const handleMcp = httpAction(async (ctx, request) => {
  // Only native and server-side clients use this endpoint.
  if (request.headers.has("origin")) return new Response(null, { status: 403 });

  const key = readMcpKey(request);
  const keyHash = key ? await hashMcpKey(key) : null;
  if (!keyHash || !(await ctx.runQuery(internal.functions.mcp.isAuthorized, { keyHash }))) {
    return new Response(null, {
      status: 401,
      headers: { "WWW-Authenticate": 'Bearer realm="Bitacory"', "Cache-Control": "no-store" },
    });
  }

  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  }

  const server = new McpServer({ name: "bitacory", version: "1.0.0" }, {
    instructions: "Guardá contenido únicamente cuando el usuario lo pida. Respetá sus palabras y no inventes detalles de terapia ni compromisos.",
  });

  server.registerTool("create_note", {
    title: "Crear nota",
    description: "Guarda una nota nueva en Bitacory, por ejemplo un registro de lo conversado en terapia.",
    inputSchema: {
      title,
      body: z.string().trim().min(1).max(50_000).describe("Contenido de la nota en Markdown"),
      tags: z.array(z.string().trim().min(1).max(50)).max(10).optional(),
    },
    annotations: createAnnotations,
  }, async (note) => creationResult(
    await ctx.runMutation(internal.functions.mcp.createNote, { keyHash, ...note }),
    "Nota guardada en Bitacory.",
  ));

  server.registerTool("create_goal", {
    title: "Crear objetivo",
    description: "Crea un objetivo en curso en Bitacory con los pasos y la fecha que haya indicado el usuario.",
    inputSchema: {
      title,
      description: z.string().trim().max(5_000).optional(),
      milestones: z.array(z.string().trim().min(1).max(200)).max(20).optional(),
      targetDate: z.iso.date().describe("Fecha objetivo en formato AAAA-MM-DD").optional(),
    },
    annotations: createAnnotations,
  }, async (goal) => creationResult(
    await ctx.runMutation(internal.functions.mcp.createGoal, { keyHash, ...goal }),
    "Objetivo guardado en Bitacory.",
  ));

  const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true });
  await server.connect(transport);
  try {
    const response = await transport.handleRequest(request);
    response.headers.set("Cache-Control", "no-store");
    return response;
  } finally {
    await server.close();
  }
});

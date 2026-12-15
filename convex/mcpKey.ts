export const MCP_PATH = "/mcp";
const KEY_PREFIX = "btc_mcp_";
export const MCP_KEY_LIFETIME = 90 * 24 * 60 * 60 * 1000;

function toHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function newMcpKey() {
  return KEY_PREFIX + toHex(crypto.getRandomValues(new Uint8Array(32)));
}

export async function hashMcpKey(key: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
  return toHex(new Uint8Array(digest));
}

export function readMcpKey(request: Request) {
  return /^Bearer (btc_mcp_[0-9a-f]{64})$/i.exec(
    request.headers.get("authorization") ?? "",
  )?.[1];
}

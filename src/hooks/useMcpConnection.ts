import { useAction, useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export function useMcpConnection() {
  return {
    connection: useQuery(api.functions.mcp.status),
    issueKey: useAction(api.functions.mcp.issueKey),
    revokeKey: useMutation(api.functions.mcp.revokeKey),
  };
}

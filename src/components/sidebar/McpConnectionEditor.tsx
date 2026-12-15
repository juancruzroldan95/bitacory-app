import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMcpConnection } from "@/hooks/useMcpConnection";

export function McpConnectionEditor() {
  const { connection, issueKey, revokeKey } = useMcpConnection();
  const [key, setKey] = useState<string>();
  const [pending, setPending] = useState(false);
  const expiresAt = connection?.expiresAt;
  const hasActiveKey = expiresAt != null;

  async function changeKey(operation: "issue" | "revoke") {
    setPending(true);
    try {
      if (operation === "issue") {
        setKey(await issueKey({}));
      } else {
        await revokeKey({});
        setKey(undefined);
        toast.success("Clave revocada.");
      }
    } catch {
      toast.error("No pudimos guardar el cambio. Volvé a intentar.");
    } finally {
      setPending(false);
    }
  }

  async function copyKey() {
    if (!key) return;

    try {
      await navigator.clipboard.writeText(key);
      toast.success("Clave copiada.");
    } catch {
      toast.error("No pudimos copiar la clave. Podés seleccionarla y copiarla desde el campo.");
    }
  }

  return (
    <section aria-labelledby="mcp-heading" className="space-y-4">
      <div className="space-y-1">
        <h3 id="mcp-heading" className="font-medium">Conectá Codex con Bitacory</h3>
        <p className="text-sm text-muted-foreground">
          Usá esta clave para crear notas y objetivos desde Codex.
          Podés revocarla en cualquier momento.
        </p>
      </div>

      {connection === undefined ? (
        <p role="status" className="text-sm text-muted-foreground">Cargando conexión…</p>
      ) : (
        <>
          {connection.endpoint && (
            <div className="space-y-2">
              <Label htmlFor="mcp-endpoint">URL del servidor MCP</Label>
              <Input id="mcp-endpoint" className="font-mono" value={connection.endpoint} readOnly />
            </div>
          )}

          <p role="status" className="text-sm text-muted-foreground">
            {hasActiveKey
              ? `Clave activa hasta el ${new Date(expiresAt).toLocaleDateString("es-AR")}.`
              : "Podés generar una clave válida por 90 días."}
          </p>

          <div className="flex flex-wrap gap-2">
            <Button disabled={pending} onClick={() => void changeKey("issue")}>
              {hasActiveKey ? "Reemplazar clave" : "Generar clave"}
            </Button>
            {hasActiveKey && (
              <Button variant="outline" disabled={pending} onClick={() => void changeKey("revoke")}>
                Revocar clave
              </Button>
            )}
          </div>

          {key && (
            <div className="space-y-2">
              <Label htmlFor="mcp-key">Tu clave de acceso</Label>
              <p id="mcp-key-help" className="text-sm text-muted-foreground">
                Copiala ahora. Solo se muestra al generarla. Guardala como BITACORY_MCP_TOKEN
                en el entorno de Codex.
              </p>
              <Input id="mcp-key" aria-describedby="mcp-key-help" className="font-mono" value={key} readOnly />
              <Button variant="outline" onClick={() => void copyKey()}>Copiar clave</Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

import { JournalDisclosure } from "./JournalDisclosure";
import { useState } from "react";
import { toast } from "sonner";
import { journeys } from "@/convex/journalContent";
import {
  useAnswer,
  useAnswerActions,
  type Answer,
  type AnswerWriter,
  type Question,
} from "@/hooks/useJournal";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { formatDay } from "./dates";

function label(item: Question | Answer) {
  if (item.kind === "journey")
    return (
      journeys.find((j) => j.id === item.journey)?.title +
      " · Día " +
      ((item.step ?? 0) + 1)
    );
  return item.kind === "daily" ? "Pregunta diaria" : "Registro emocional";
}

export function AnswerHistory({
  entries,
  answer,
}: AnswerWriter & { entries: Answer[] }) {
  const [count, setCount] = useState(5);
  return (
    <JournalDisclosure label={`Mis respuestas (${entries.length})`}>
      {entries.length === 0 && (
        <p className="py-2 text-foreground/75">
          Acá vas a encontrar tus respuestas a las preguntas diarias, los
          registros emocionales y los recorridos.
        </p>
      )}
      <div className="divide-y">
        {entries.slice(0, count).map((item) => (
          <button
            key={item.id}
            onClick={() => answer(item)}
            className="block w-full space-y-1 rounded-md px-2 py-3 text-left transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-ring"
          >
            <span className="block text-xs text-foreground/75">
              {formatDay(item.day)} · {label(item)}
            </span>
            <span className="font-serif text-base">{item.prompt}</span>
          </button>
        ))}
      </div>
      {count < entries.length && (
        <Button variant="ghost" onClick={() => setCount(count + 10)}>
          Ver más respuestas
        </Button>
      )}
    </JournalDisclosure>
  );
}

export function AnswerDialog({
  item,
  today,
  close,
}: {
  item: Question | Answer;
  today: string;
  close: () => void;
}) {
  const existing = "id" in item ? item : undefined;
  const data = useAnswer(existing?.id);
  const { save, remove } = useAnswerActions();
  const [draft, setDraft] = useState<string>();
  const [pending, setPending] = useState(false);
  const [confirm, setConfirm] = useState<"delete" | "discard">();
  const prompt =
    "prompt" in item
      ? item.prompt
      : journeys.find((j) => j.id === item.journey)?.steps[item.step];
  const body = draft ?? data?.body ?? "";
  const dirty = draft !== undefined && draft !== (data?.body ?? "");
  const stale = existing && data && existing.updated !== data.updatedAt;
  function dismiss() {
    if (pending) return;
    if (dirty) setConfirm("discard");
    else close();
  }
  async function submit() {
    if (pending) return;
    setPending(true);
    try {
      if (confirm === "delete" && existing) {
        await remove({ id: existing.id, updated: existing.updated });
        toast.success("Respuesta eliminada");
      } else {
        await save({
          target:
            "id" in item
              ? { kind: "edit", id: item.id, updated: item.updated }
              : item,
          body,
          day: today,
        });
        toast.success("Guardamos tu respuesta en Hoy");
      }
      close();
    } catch {
      toast.error(
        "No pudimos guardar el cambio. Revisá si ya respondiste desde otra ventana.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) dismiss();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogDescription className="pr-7">
            {label(item)} · {formatDay(existing?.day ?? today)}
          </DialogDescription>
          <DialogTitle className="font-serif text-xl leading-snug font-medium">
            {prompt}
          </DialogTitle>
        </DialogHeader>
        {existing && !data && !dirty ? (
          <p role="status">
            {data === undefined
              ? "Cargando…"
              : "Esta respuesta ya no está disponible."}
          </p>
        ) : (
          <>
            <Textarea
              autoFocus
              aria-label="Tu respuesta"
              className="min-h-40 max-h-[42dvh] font-serif leading-relaxed"
              placeholder="Escribí lo que te salga…"
              value={body}
              onChange={(e) => setDraft(e.target.value)}
              disabled={pending || !!confirm}
            />
            {stale && (
              <p role="alert">
                La respuesta cambió en otra ventana. Copiá tu texto antes de
                volver a abrirla.
              </p>
            )}
            {confirm ? (
              <div className="space-y-3">
                <p role="alert">
                  {confirm === "delete"
                    ? "¿Eliminar esta respuesta de tu historial?"
                    : "¿Descartar los cambios sin guardar?"}
                </p>
                <Button
                  variant="outline"
                  disabled={pending}
                  onClick={() => setConfirm(undefined)}
                >
                  Volver
                </Button>
                <Button
                  className="ml-2"
                  variant="destructive"
                  disabled={pending}
                  onClick={confirm === "delete" ? submit : close}
                >
                  {confirm === "delete" ? "Sí, eliminar" : "Descartar"}
                </Button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-end gap-2">
                {existing && (
                  <Button
                    className="mr-auto"
                    variant="ghost"
                    disabled={pending || !!stale}
                    onClick={() => setConfirm("delete")}
                  >
                    Eliminar
                  </Button>
                )}
                <Button variant="ghost" disabled={pending} onClick={dismiss}>
                  Cerrar
                </Button>
                <Button
                  disabled={pending || !dirty || !body.trim() || !!stale}
                  onClick={submit}
                >
                  {pending
                    ? "Guardando…"
                    : existing
                      ? "Guardar cambios"
                      : "Guardar respuesta"}
                </Button>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

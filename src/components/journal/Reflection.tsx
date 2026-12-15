import { useState } from "react";
import { Link } from "react-router";
import {
  useReflection,
  useAnswer,
  type Answer,
  type Entry,
} from "@/hooks/useJournal";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatDay, localDay } from "./dates";

export function Reflection({
  entries,
  journey = false,
}: {
  entries: (Entry | Answer)[];
  journey?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" disabled={!entries.length}>
          {journey
            ? "Reflexionar sobre el recorrido"
            : entries[0]?.kind === "note"
              ? "Elegir notas"
              : "Elegir respuestas"}
        </Button>
      </DialogTrigger>
      {open && <Selection entries={entries} journey={journey} />}
    </Dialog>
  );
}

function Selection({
  entries,
  journey,
}: {
  entries: (Entry | Answer)[];
  journey: boolean;
}) {
  const [selected, setSelected] = useState<(Entry | Answer)[]>([]);
  const [result, setResult] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const reflect = useReflection();
  const changed = selected.some(
    (n) => !entries.some((e) => e.id === n.id && e.updated === n.updated),
  );
  async function generate() {
    setPending(true);
    setError(false);
    try {
      setResult(
        await reflect({
          selection: selected.map((n) =>
            n.kind === "note"
              ? { id: n.id, updated: n.updated }
              : { answerId: n.id, updated: n.updated },
          ),
          scope: journey ? "journey" : "week",
        }),
      );
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }
  return (
    <DialogContent className="max-h-[85dvh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>
          {journey ? "Tu recorrido" : "Tu semana"} en perspectiva
        </DialogTitle>
        <DialogDescription>
          {result
            ? "Reflexión generada con IA. Podés copiarla antes de cerrar."
            : "Al generar la reflexión se envían a OpenAI solo los textos que marques y sus títulos o preguntas. Elegí hasta 14. La respuesta no se guarda."}
        </DialogDescription>
      </DialogHeader>
      {result ? (
        <p className="whitespace-pre-line font-serif text-base leading-relaxed wrap-anywhere">
          {result}
        </p>
      ) : (
        <>
          <div className="divide-y">
            {entries.map((n) => {
              const checked = selected.some((e) => e.id === n.id);
              return (
                <div className="flex items-center gap-3" key={n.id}>
                  <label className="flex min-w-0 flex-1 items-center gap-3 py-3">
                    <input
                      type="checkbox"
                      className="size-5 shrink-0 accent-primary"
                      disabled={pending || (!checked && selected.length >= 14)}
                      checked={checked}
                      onChange={() =>
                        setSelected(
                          checked
                            ? selected.filter((e) => e.id !== n.id)
                            : [...selected, n],
                        )
                      }
                    />
                    <span className="wrap-anywhere">
                      {n.title || "Sin título"}
                      <small className="block">
                        {formatDay(
                          n.kind === "note"
                            ? localDay(new Date(n.date))
                            : n.day,
                        )}
                      </small>
                    </span>
                  </label>
                  {n.kind === "note" ? (
                    <Link
                      className="underline"
                      target="_blank"
                      rel="noopener"
                      to={"/app/notes/" + n.id}
                    >
                      Leer
                    </Link>
                  ) : (
                    <AnswerPreview entry={n} />
                  )}
                </div>
              );
            })}
          </div>
          {changed && (
            <Button variant="outline" onClick={() => setSelected([])}>
              Cambió el contenido. Volver a elegir
            </Button>
          )}
          {error && (
            <p role="alert">
              No pudimos generar la reflexión. Probá con menos texto o volvé a
              intentarlo más tarde.
            </p>
          )}
          <Button
            disabled={!selected.length || changed || pending}
            onClick={generate}
          >
            {pending ? "Preparando tu reflexión…" : "Generar reflexión con IA"}
          </Button>
        </>
      )}
    </DialogContent>
  );
}

function AnswerPreview({ entry }: { entry: Answer }) {
  const [open, setOpen] = useState(false);
  const data = useAnswer(open ? entry.id : undefined);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="underline">Leer</button>
      </DialogTrigger>
      <DialogContent className="max-h-[80dvh] overflow-auto">
        <DialogHeader>
          <DialogTitle>{entry.prompt}</DialogTitle>
          <DialogDescription>{formatDay(entry.day)}</DialogDescription>
        </DialogHeader>
        <p className="font-serif whitespace-pre-wrap wrap-anywhere">
          {data === undefined
            ? "Cargando…"
            : (data?.body ?? "Respuesta no disponible")}
        </p>
      </DialogContent>
    </Dialog>
  );
}

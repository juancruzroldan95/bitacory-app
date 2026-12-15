import { useState } from "react";
import { Link } from "react-router";
import { useReflection, type Entry } from "@/hooks/useJournal";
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
  entries: Entry[];
  journey?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" disabled={!entries.length}>
          {journey ? "Reflexionar sobre el recorrido" : "Elegir notas"}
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
  entries: Entry[];
  journey: boolean;
}) {
  const [selected, setSelected] = useState<Entry[]>([]);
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
          selection: selected.map(({ id, updated }) => ({ id, updated })),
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
            : "Al generar la reflexión se envían a OpenAI el título, la consigna y el texto de las notas que marques. Elegí hasta 14. La respuesta no se guarda."}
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
                        {formatDay(localDay(new Date(n.date)))}
                      </small>
                    </span>
                  </label>
                  <Link
                    className="underline"
                    target="_blank"
                    rel="noopener"
                    to={"/app/notes/" + n.id}
                  >
                    Leer
                  </Link>
                </div>
              );
            })}
          </div>
          {changed && (
            <Button variant="outline" onClick={() => setSelected([])}>
              Cambió una nota. Volver a elegir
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

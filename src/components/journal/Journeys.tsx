import { JournalDisclosure } from "./JournalDisclosure";
import { useState } from "react";
import { Check, ChevronRight } from "lucide-react";
import { journeys } from "@/convex/journalContent";
import type { Answer, AnswerWriter } from "@/hooks/useJournal";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Reflection } from "./Reflection";

export function Journeys({
  entries,
  answer,
}: AnswerWriter & { entries: Answer[] }) {
  const [selected, select] = useState<string>();
  const [open, setOpen] = useState(false);
  const paths = journeys.map((path) => {
    const answers = entries
      .filter((n) => n.journey === path.id)
      .sort((a, b) => (a.step ?? 0) - (b.step ?? 0));
    const step = path.steps.findIndex(
      (_, i) => !answers.some((n) => n.step === i),
    );
    return {
      ...path,
      answers,
      step,
      count: answers.length,
    };
  });
  const latest = entries
    .filter((n) => n.journey)
    .sort((a, b) => b.updated - a.updated)[0];
  const current =
    paths.find((p) => p.id === (selected ?? latest?.journey)) ?? paths[0];
  const complete = current.step === -1;
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <h2 className="font-heading text-xl font-semibold">Recorridos</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              className="min-h-11 text-foreground transition-none"
            >
              Ver todos <ChevronRight />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[85dvh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Recorridos de escritura</DialogTitle>
              <DialogDescription>
                Una pregunta por día, a tu ritmo. Podés cambiar de recorrido sin
                perder lo que escribiste.
              </DialogDescription>
            </DialogHeader>
            <div className="grid divide-y">
              {paths.map((p) => (
                <button
                  key={p.id}
                  className="flex items-center justify-between gap-3 rounded-lg p-3 text-left hover:bg-muted focus-visible:outline-ring"
                  onClick={() => {
                    select(p.id);
                    setOpen(false);
                  }}
                >
                  {p.title}
                  <span className="shrink-0 text-xs">
                    {p.answers.length ? p.count + " de " : ""}
                    {p.steps.length} días
                  </span>
                </button>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <h3 className="font-medium">{current.title}</h3>
      <div className="flex gap-1" aria-hidden>
        {current.steps.map((s, i) => (
          <span
            key={s}
            className={
              "h-1.5 flex-1 rounded-full " +
              (current.answers.some((n) => n.step === i)
                ? "bg-primary"
                : "bg-muted")
            }
          />
        ))}
      </div>
      {complete ? (
        <>
          <p>Completaste los {current.steps.length} días.</p>
          <Reflection journey entries={current.answers} />
        </>
      ) : (
        <>
          <p className="text-sm text-foreground/75">
            Día {current.step + 1} de {current.steps.length}
          </p>
          <p className="font-serif">{current.steps[current.step]}</p>
          <Button
            variant="outline"
            onClick={() =>
              answer({
                kind: "journey",
                journey: current.id,
                step: current.step,
              })
            }
          >
            {current.answers.length ? "Continuar" : "Empezar recorrido"}
          </Button>
        </>
      )}
      <JournalDisclosure key={current.id} label="Ver las preguntas">
        {current.steps.map((question, i) => {
          const existing = current.answers.find((n) => n.step === i);
          return (
            <button
              key={question}
              disabled={!existing && i !== current.step}
              onClick={() =>
                answer(
                  existing ?? { kind: "journey", journey: current.id, step: i },
                )
              }
              className="flex w-full items-start gap-2 rounded-lg p-2 text-left transition-colors enabled:hover:bg-primary/5 enabled:hover:text-primary disabled:text-foreground/70"
            >
              {existing ? (
                <Check aria-label="Completado" className="size-5 shrink-0 text-primary" />
              ) : (
                <span className="w-5 shrink-0">{i + 1}</span>
              )}
              {question}
            </button>
          );
        })}
      </JournalDisclosure>
    </section>
  );
}

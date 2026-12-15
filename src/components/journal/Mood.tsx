import { useState } from "react";
import { Angry, Frown, Meh, Smile, Laugh } from "lucide-react";
import { toast } from "sonner";
import { influences, moods } from "@/convex/journalContent";
import type { Doc } from "@/convex/_generated/dataModel";
import { useSaveMood, type Writer } from "@/hooks/useJournal";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const faces = [Angry, Frown, Meh, Smile, Laugh];

export function Mood({
  day,
  saved,
  write,
  busy,
}: Writer & { day: string; saved?: Doc<"checkIns"> }) {
  const [choice, setChoice] = useState<number>();
  const [factors, setFactors] = useState(saved?.factors ?? []);
  const [comment, setComment] = useState(saved?.comment ?? "");
  const [pending, setPending] = useState(false);
  const save = useSaveMood();
  const mood = choice ?? saved?.mood;
  return (
    <section className="space-y-4">
      <h2 className="font-heading text-xl font-semibold">
        ¿Cómo te sentís hoy?
      </h2>
      <div className="grid max-w-md grid-cols-5 gap-1">
        {faces.map((Face, i) => (
          <button
            key={i}
            disabled={pending}
            aria-pressed={mood === i}
            onClick={() => setChoice(i)}
            className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl text-xs hover:bg-muted focus-visible:outline-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            <Face aria-hidden className="size-6" strokeWidth={1.6} />
            {moods[i][0]}
          </button>
        ))}
      </div>
      {choice !== undefined ? (
        <form
          className="space-y-3 text-sm"
          onSubmit={async (e) => {
            e.preventDefault();
            setPending(true);
            try {
              await save({ day, mood: choice, factors, comment });
              setChoice(undefined);
              toast.success("Guardamos cómo te sentís hoy");
            } catch {
              toast.error(
                "No pudimos guardar tu registro. Volvé a intentarlo.",
              );
            } finally {
              setPending(false);
            }
          }}
        >
          <fieldset disabled={pending} className="flex flex-wrap gap-2">
            <legend className="mb-3">
              ¿Qué está influyendo?{" "}
              <span className="text-foreground/70">(opcional)</span>
            </legend>
            {influences.map((value) => (
              <Button
                type="button"
                key={value}
                aria-pressed={factors.includes(value)}
                variant={factors.includes(value) ? "default" : "outline"}
                onClick={() =>
                  setFactors(
                    factors.includes(value)
                      ? factors.filter((v) => v !== value)
                      : [...factors, value],
                  )
                }
              >
                {value}
              </Button>
            ))}
          </fieldset>
          <Textarea
            aria-label="¿Querés contar un poco más?"
            placeholder="¿Querés contar un poco más?"
            maxLength={1000}
            disabled={pending}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <Button disabled={pending}>Guardar registro</Button>
          <Button
            type="button"
            variant="ghost"
            disabled={pending}
            onClick={() => {
              setChoice(undefined);
              setComment(saved?.comment ?? "");
              setFactors(saved?.factors ?? []);
            }}
          >
            Cancelar
          </Button>
        </form>
      ) : saved ? (
        <div className="space-y-2">
          <p className="text-sm text-foreground/75">
            Registraste cómo te sentís. Tocá una cara para cambiarlo.
          </p>
          <p className="font-serif">{moods[saved.mood][1]}</p>
          <Button
            variant="outline"
            disabled={busy}
            onClick={() =>
              write({
                title: "Cómo me siento hoy",
                prompt: moods[saved.mood][1],
              })
            }
          >
            Escribir sobre esto
          </Button>
        </div>
      ) : null}
    </section>
  );
}

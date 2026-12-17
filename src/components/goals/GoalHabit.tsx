import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Sprout } from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { habitDay } from "@/convex/habitDates";
import { formatDay } from "@/components/journal/dates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function readCalendar() {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  return { timeZone, today: habitDay(Date.now(), timeZone) };
}

function useCalendar() {
  const [calendar, setCalendar] = useState(readCalendar);
  useEffect(() => {
    const refresh = () => {
      const next = readCalendar();
      setCalendar((previous) => previous.today === next.today && previous.timeZone === next.timeZone ? previous : next);
    };
    window.addEventListener("focus", refresh);
    const timer = window.setInterval(refresh, 30_000);
    return () => {
      window.removeEventListener("focus", refresh);
      window.clearInterval(timer);
    };
  }, []);
  return calendar;
}

export function GoalHabit({ goalId, habit, active }: {
  goalId: Id<"goals">;
  habit?: string;
  active: boolean;
}) {
  const navigate = useNavigate();
  const calendar = useCalendar();
  const overview = useQuery(api.functions.habits.overview, habit ? { goalId, today: calendar.today } : "skip");
  const create = useMutation(api.functions.habits.create);
  const record = useMutation(api.functions.habits.recordToday);
  const saveReview = useMutation(api.functions.habits.saveReview);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [pending, setPending] = useState(false);

  const run = async (work: () => Promise<void>, error: string) => {
    if (pending) return;
    setPending(true);
    try {
      await work();
    } catch {
      toast.error(error);
    } finally {
      setPending(false);
    }
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    void run(async () => {
      await create({ goalId, name });
      setAdding(false);
    }, "No se pudo agregar el hábito. Probá de nuevo.");
  };
  const mark = (done: boolean) => {
    void run(async () => {
      await record({ goalId, ...calendar, done });
    }, "No se pudo guardar la respuesta. Probá de nuevo.");
  };
  const review = overview?.review;

  if (!active && !habit) return null;

  return (
    <section aria-label="Hábito del objetivo" className="space-y-2 border-t border-border/50 pt-3">
      <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
        <Sprout aria-hidden="true" className="h-4 w-4 text-primary" /> Hábito
      </p>
      {!habit ? (
        adding ? (
          <form onSubmit={submit} className="space-y-2">
            <Input aria-label="Nombre del hábito" value={name} maxLength={100} disabled={pending}
              onChange={(event) => setName(event.target.value)} placeholder="Ej.: no abrir redes antes del desayuno" />
            <div className="flex flex-wrap gap-2">
              <Button type="submit" size="sm" disabled={pending || !name.trim()} className="max-md:min-h-11">Guardar hábito</Button>
              <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={() => setAdding(false)} className="max-md:min-h-11">Cancelar</Button>
            </div>
          </form>
        ) : (
          <Button type="button" size="sm" variant="outline" onClick={() => setAdding(true)} className="max-md:min-h-11">Agregar hábito</Button>
        )
      ) : (
        <>
          <p className="break-words text-sm text-foreground">{habit}</p>
          {active && (
            <div role="group" aria-label="Registro de hoy" className="grid grid-cols-2 gap-2">
              {([true, false] as const).map((done) => (
                <Button key={String(done)} type="button" size="sm"
                  variant={overview?.today === done ? "secondary" : "outline"}
                  aria-pressed={overview?.today === done} disabled={pending || !overview}
                  onClick={() => mark(done)} className="max-md:min-h-11">
                  {done ? "Lo hice" : "No lo hice"}
                </Button>
              ))}
            </div>
          )}
          <p role="status" className="text-xs text-muted-foreground">
            {!overview ? "Cargando registro…" : overview.current.total
              ? `Esta semana: lo hiciste ${overview.current.done} de ${overview.current.total} ${overview.current.total === 1 ? "día registrado" : "días registrados"}.`
              : "Todavía no registraste ningún día esta semana."}
          </p>
          {review && (
            <div className="space-y-2 rounded-lg border border-border/50 bg-muted/30 p-3">
              <div>
                <p className="text-sm font-medium">Revisión semanal</p>
                <p className="text-xs text-muted-foreground">Semana del {formatDay(review.start)}</p>
              </div>
              <p className="text-sm">Lo hiciste {review.done} de {review.total} {review.total === 1 ? "día registrado" : "días registrados"}.</p>
              <p className="text-sm text-muted-foreground">{review.question}</p>
              <Button type="button" size="sm" variant="outline" disabled={pending} className="max-md:min-h-11"
                onClick={() => void run(async () => {
                  const noteId = review.noteId ?? await saveReview({ goalId, week: review.start, timeZone: calendar.timeZone });
                  navigate(`/app/notes/${noteId}`);
                }, "No se pudo abrir la nota de revisión. Probá de nuevo.")}>
                {review.noteId ? "Abrir nota de revisión" : "Guardar como nota"}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

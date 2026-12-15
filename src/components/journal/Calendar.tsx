import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useMonth,
  type Answer,
  type AnswerWriter,
  type Entry,
  type Writer,
} from "@/hooks/useJournal";
import { moods } from "@/convex/journalContent";
import { Button } from "@/components/ui/button";
import { formatDay, localDay } from "./dates";

export function Calendar({
  today,
  entries,
  answers,
  answer,
  write,
  busy,
}: Writer &
  AnswerWriter & { answers: Answer[]; today: string; entries: Entry[] }) {
  const [selected, setSelected] = useState(today);
  const month = selected.slice(0, 7);
  const records = useMonth(month);
  const first = new Date(month + "-01T12:00:00");
  const year = first.getFullYear(),
    index = first.getMonth();
  const start = (first.getDay() + 6) % 7;
  const length = new Date(year, index + 1, 0).getDate();
  const dates = entries.map((n) => localDay(new Date(n.date)));
  const days = new Set(
    [...dates, ...answers.map((a) => a.day)].filter((d) => d.startsWith(month)),
  );
  const record = records?.find((r) => r.day === selected);
  const responses = answers.filter((a) => a.day === selected);
  const notes = entries.filter((_, i) => dates[i] === selected);
  return (
    <section className="space-y-3">
      <h2 className="font-heading text-xl font-semibold">Tu calendario</h2>
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Mes anterior"
          onClick={() => setSelected(localDay(new Date(year, index - 1, 1)))}
        >
          <ChevronLeft />
        </Button>
        <span className="font-medium first-letter:uppercase">
          {first.toLocaleDateString("es-AR", {
            month: "long",
            year: "numeric",
          })}
        </span>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Mes siguiente"
          disabled={month === today.slice(0, 7)}
          onClick={() => setSelected(localDay(new Date(year, index + 1, 1)))}
        >
          <ChevronRight />
        </Button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm tabular-nums">
        {Array.from("LMXJVSD", (d) => (
          <span key={d} className="pb-1 text-xs">
            {d}
          </span>
        ))}
        {Array.from({ length }, (_, i) => {
          const day = month + "-" + String(i + 1).padStart(2, "0");
          const mood = records?.find((r) => r.day === day)?.mood;
          const written = days.has(day);
          return (
            <button
              key={day}
              disabled={day > today}
              aria-pressed={selected === day}
              aria-label={[
                formatDay(day),
                written ? "con escritura" : "",
                mood !== undefined ? moods[mood][0] : "",
              ]
                .filter(Boolean)
                .join(", ")}
              style={i === 0 ? { gridColumnStart: start + 1 } : undefined}
              onClick={() => setSelected(day)}
              className={
                "flex h-12 flex-col items-center justify-center rounded-xl hover:ring-1 focus-visible:outline-ring disabled:opacity-40 aria-pressed:ring-2 aria-pressed:ring-foreground " +
                (written ? "bg-primary text-primary-foreground" : "bg-muted/60")
              }
            >
              {i + 1}
              {mood !== undefined && (
                <span aria-hidden className="mt-1 flex h-2 items-end gap-px">
                  {Array.from({ length: mood + 1 }, (_, j) => (
                    <span
                      className="w-0.5 rounded-sm bg-current"
                      style={{ height: j + 4 }}
                      key={j}
                    />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <p className="text-xs leading-relaxed text-foreground/75">
        El color marca los días que escribiste. Las barras muestran tu ánimo, de
        muy mal (1) a muy bien (5).
      </p>
      <p className="text-sm">
        {days.size === 0
          ? "Todavía no hay escritos este mes."
          : "Escribiste " +
            days.size +
            (days.size === 1 ? " día" : " días") +
            " este mes."}{" "}
        {answers.length} {answers.length === 1 ? "respuesta" : "respuestas"} y{" "}
        {entries.length} {entries.length === 1 ? "nota" : "notas"} en total.
      </p>
      <div
        aria-live="polite"
        className="grid gap-2 border-t pt-3 text-sm wrap-anywhere"
      >
        <strong>{formatDay(selected)}</strong>
        {record && (
          <>
            <p>{[moods[record.mood][0], ...record.factors].join(" · ")}</p>
            <p className="whitespace-pre-line">{record.comment}</p>
          </>
        )}
        {!!responses.length && <strong>Respuestas</strong>}
        {responses.map((a) => (
          <button
            className="py-1 text-left underline underline-offset-4"
            key={a.id}
            onClick={() => answer(a)}
          >
            {a.prompt}
          </button>
        ))}
        {!!notes.length && <strong>Notas</strong>}
        {notes.map((n) => (
          <button
            key={n.id}
            className="py-1 text-left underline underline-offset-4"
            disabled={busy}
            onClick={() => write(n)}
          >
            {n.title || "Sin título"}
          </button>
        ))}
        {records && !record && !responses.length && !notes.length && (
          <p>Sin registros para este día.</p>
        )}
      </div>
    </section>
  );
}

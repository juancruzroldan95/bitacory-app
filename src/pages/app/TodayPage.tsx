import { useState, useEffect } from "react";
import { Feather, RefreshCw, Sun } from "lucide-react";
import { AppPageHeader, AppPageBody } from "@/components/app/AppPage";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { questions } from "@/convex/journalContent";
import {
  useJournal,
  useMonth,
  type Entry,
  type Answer,
  type Question,
  type Writer,
} from "@/hooks/useJournal";
import { useNote } from "@/hooks/useNotes";
import { useProfile } from "@/hooks/useProfile";
import { AnswerDialog, AnswerHistory } from "@/components/journal/Answers";
import { Mood } from "@/components/journal/Mood";
import { Journeys } from "@/components/journal/Journeys";
import { Calendar } from "@/components/journal/Calendar";
import { Reflection } from "@/components/journal/Reflection";
import { localDay, formatDay, shift } from "@/components/journal/dates";

function Memories({
  entries,
  today,
  write,
  busy,
}: Writer & { entries: Entry[]; today: string }) {
  const letters = entries
    .filter((n) => n.revisit && n.revisit <= today)
    .sort((a, b) => b.revisit!.localeCompare(a.revisit!));
  const cutoff = shift(today, -7);
  const memories = entries.filter(
    (n) => !n.revisit && localDay(new Date(n.date)) <= cutoff,
  );
  const anniversary = memories.find(
    (n) => localDay(new Date(n.date)).slice(5) === today.slice(5),
  );
  const selected =
    anniversary ?? memories[(Date.parse(today) / 86400000) % memories.length];
  const note = useNote(selected?.id).note;
  if (!letters.length && !note) return null;
  return (
    <section className="space-y-3 wrap-anywhere">
      <h2 className="font-heading text-xl font-semibold">Para volver a leer</h2>
      {letters.map((n) => (
        <button
          className="block text-left underline underline-offset-4"
          key={n.id}
          disabled={busy}
          onClick={() => write(n)}
        >
          {n.title} · {formatDay(n.revisit!)}
        </button>
      ))}
      {note && selected && (
        <>
          <p className="text-sm text-foreground/75">
            El {formatDay(localDay(new Date(selected.date)))} escribiste
          </p>
          <blockquote className="font-serif text-lg leading-relaxed">
            «{note.body.slice(0, 180).trim()}
            {note.body.length > 180 ? "…" : ""}»
          </blockquote>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => write(selected)}
            >
              Volver a leer
            </Button>
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() =>
                write({
                  title: "Volver a pensar en " + selected.title,
                  prompt: "¿Cómo te sentís con esto hoy?",
                  source: selected.id,
                })
              }
            >
              Escribir una reflexión
            </Button>
          </div>
        </>
      )}
    </section>
  );
}

export default function TodayPage() {
  const [today, setToday] = useState(() => localDay(new Date()));
  useEffect(() => {
    const refresh = () => setToday(localDay(new Date()));
    const timer = setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const { profile } = useProfile();
  const name = profile?.displayName?.split(" ")[0];
  return (
    <>
      <AppPageHeader
        icon={Sun}
        title="Hoy"
        action={
          <time dateTime={today} className="text-sm text-foreground/80">
            {formatDay(today)}
          </time>
        }
      />
      <AppPageBody>
        <div className="mx-auto max-w-5xl space-y-6 pb-12 sm:space-y-9">
          <Today
            key={today}
            today={today}
            name={
              name && !name.includes("@") && name !== "Usuario"
                ? name
                : undefined
            }
          />
        </div>
      </AppPageBody>
    </>
  );
}

function Today({ today, name }: { today: string; name?: string }) {
  const [offset, setOffset] = useState(0);
  const { entries, answers, loading, write, busy } = useJournal();
  const records = useMonth(today.slice(0, 7));
  const saved = records?.find((r) => r.day === today);
  const [editing, setEditing] = useState<Answer | Question>();
  const ordered = [...answers].sort(
    (a, b) => b.day.localeCompare(a.day) || b.updated - a.updated,
  );
  const chosen = ordered.find(
    (n) =>
      n.kind === "daily" && n.day === today && questions.includes(n.prompt),
  );
  function answer(item: Question | Answer) {
    if ("id" in item || item.kind === "journey") setEditing(item);
    else
      setEditing(
        ordered.find(
          (n) =>
            n.kind === item.kind && n.day === today && n.prompt === item.prompt,
        ) ?? item,
      );
  }
  const start = chosen?.prompt
    ? questions.indexOf(chosen.prompt)
    : Date.parse(today) / 86400000;
  const prompt = questions[(start + offset) % questions.length];
  const written = entries.filter((n) => n.written);
  const weekStart = shift(today, -6);
  const recent = written.filter(
    (n) =>
      localDay(new Date(n.date)) >= weekStart &&
      localDay(new Date(n.date)) <= today,
  );
  const response = ordered.find(
    (n) => n.kind === "daily" && n.day === today && n.prompt === prompt,
  );
  const recentAnswers = ordered.filter(
    (n) => n.day >= weekStart && n.day <= today,
  );
  const writer = { write, busy };
  return (
    <>
      <section className="space-y-4 border-b pt-2 pb-6 sm:space-y-6 sm:pt-5 sm:pb-9">
        {name && <p className="font-medium wrap-anywhere">Hola, {name}</p>}
        <h2
          aria-live="polite"
          className="max-w-[32ch] font-serif text-2xl leading-snug text-balance sm:text-4xl"
        >
          {prompt}
        </h2>
        <div className="flex flex-wrap items-center gap-1 sm:gap-2">
          <Button
            className="min-h-11"
            disabled={busy}
            onClick={() => answer({ kind: "daily", prompt })}
          >
            <Feather />
            {response ? "Leer mi respuesta" : "Responder"}
          </Button>
          <Button
            className="min-h-11 px-2 text-foreground transition-none"
            variant="ghost"
            onClick={() => setOffset((i) => i + 1)}
          >
            <RefreshCw />
            <span className="max-[390px]:sr-only">Otra pregunta</span>
            <span aria-hidden className="min-[391px]:hidden">
              Otra
            </span>
          </Button>
        </div>
        {!loading && <AnswerHistory entries={ordered} answer={answer} />}
      </section>
      {editing && (
        <AnswerDialog
          today={today}
          item={editing}
          close={() => {
            setEditing(undefined);
            setOffset(0);
          }}
        />
      )}
      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
        <div className="min-w-0 space-y-7 [&>section+section]:border-t [&>section+section]:pt-6">
          {records ? (
            <Mood
              key={saved?._id ?? "new"}
              day={today}
              saved={saved}
              answer={answer}
            />
          ) : (
            <Skeleton className="h-24" />
          )}
          {loading ? (
            <Skeleton className="h-40" />
          ) : (
            <>
              <Journeys entries={answers} answer={answer} />
              <Memories entries={written} today={today} {...writer} />
              <section className="space-y-3">
                <h2 className="font-heading text-xl font-semibold">
                  Tu semana en perspectiva
                </h2>
                <p className="text-sm leading-relaxed">
                  {recent.length || recentAnswers.length
                    ? "Elegí qué querés compartir de los últimos siete días para recibir una reflexión de la IA."
                    : "Cuando escribas una nota o respondas una pregunta, vas a poder elegir si querés compartirla con la IA."}
                </p>
                <div className="flex flex-wrap gap-2">
                  {recentAnswers.length > 0 && (
                    <Reflection entries={recentAnswers} />
                  )}
                  {recent.length > 0 && <Reflection entries={recent} />}
                </div>
              </section>
            </>
          )}
        </div>
        <div className="min-w-0">
          {loading ? (
            <Skeleton className="h-72" />
          ) : (
            <Calendar
              answers={answers}
              answer={answer}
              today={today}
              entries={written}
              {...writer}
            />
          )}
        </div>
      </div>
    </>
  );
}

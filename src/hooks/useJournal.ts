import { useEffect, useState } from "react";
import {
  useAction,
  useMutation,
  usePaginatedQuery,
  useQuery,
} from "convex/react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { FunctionArgs, FunctionReturnType } from "convex/server";

const journal = api.functions.journal;
export type Entry = FunctionReturnType<typeof journal.history>["page"][number];

export type Answer = FunctionReturnType<typeof journal.answers>["page"][number];
type Target = FunctionArgs<typeof journal.saveAnswer>["target"];
export type Question = Exclude<Target, { kind: "edit" }>;
export type AnswerWriter = { answer: (target: Question | Answer) => void };

export function useAnswer(id?: Id<"journalAnswers">) {
  return useQuery(journal.getAnswer, id ? { id } : "skip");
}
export function useAnswerActions() {
  const save = useMutation(journal.saveAnswer);
  const remove = useMutation(journal.removeAnswer);
  return { save, remove };
}
export function useJournal() {
  const { results, status, loadMore } = usePaginatedQuery(
    journal.history,
    {},
    { initialNumItems: 100 },
  );
  useEffect(() => {
    if (status === "CanLoadMore") loadMore(100);
  }, [status, loadMore]);
  const answers = usePaginatedQuery(
    journal.answers,
    {},
    { initialNumItems: 100 },
  );
  const { status: answerStatus, loadMore: loadAnswers } = answers;
  useEffect(() => {
    if (answerStatus === "CanLoadMore") loadAnswers(100);
  }, [answerStatus, loadAnswers]);
  const create = useMutation(api.functions.notes.create);
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  async function write(
    input:
      | { title: string; prompt: string; source?: Id<"notes"> }
      | { id: Id<"notes"> },
  ) {
    if (busy) return;
    setBusy(true);
    try {
      const id =
        "id" in input ? input.id : await create({ ...input, body: "" });
      navigate("/app/notes/" + id, { state: { fromToday: true } });
    } catch {
      toast.error("No pudimos abrir la nota. Volvé a intentarlo.");
    } finally {
      setBusy(false);
    }
  }
  return {
    entries: results,
    answers: answers.results,
    loading: status !== "Exhausted" || answerStatus !== "Exhausted",
    write,
    busy,
  };
}

export type Writer = Pick<ReturnType<typeof useJournal>, "write" | "busy">;
export function useMonth(month: string) {
  return useQuery(journal.month, { month });
}
export function useSaveMood() {
  return useMutation(journal.saveMood);
}
export function useReflection() {
  return useAction(journal.reflect);
}
export function useReplies(source: Id<"notes">) {
  return useQuery(journal.replies, { source });
}

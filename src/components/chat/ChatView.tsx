import { useCallback, useRef, useState } from "react";
import { useNavigate } from "react-router";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowDown } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useSession } from "@/hooks/useSessions";
import { useSendMessage } from "@/hooks/useMessages";
import { MessageList } from "./MessageList";
import { MessageComposer } from "./MessageComposer";
import { ChatHeader } from "./ChatHeader";
import { SessionNoteEditsBanner } from "./SessionNoteEditsBanner";
import type { MentionedNote } from "@/types/notes";

interface ChatViewProps {
  sessionId: Id<"sessions">;
  mentionedNotes?: MentionedNote[];
  onMentionAdd?: (note: MentionedNote) => void;
  onMentionRemove?: (noteId: MentionedNote["_id"]) => void;
}

const CHAT_SKELETON = (
  <div className="flex flex-1 flex-col">
    <div className="flex-1 p-8 space-y-8">
      {[0, 1, 2].map((i) => (
        <div key={i} className={`flex ${i % 2 === 0 ? "justify-end" : "justify-start"}`}>
          <div className="space-y-2 max-w-[60%]">
            <Skeleton className={`h-4 ${i % 2 === 0 ? "w-48" : "w-64"}`} />
            <Skeleton className={`h-4 ${i % 2 === 0 ? "w-32" : "w-48"}`} />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export function ChatView({
  sessionId,
  mentionedNotes: propMentionedNotes,
  onMentionAdd: propOnMentionAdd,
  onMentionRemove: propOnMentionRemove,
}: ChatViewProps) {
  const { session, deleteSession } = useSession(sessionId);
  const sendMessage = useSendMessage();
  const navigate = useNavigate();

  const [localMentionedNotes, setLocalMentionedNotes] = useState<MentionedNote[]>([]);
  const mentionedNotes = propMentionedNotes ?? localMentionedNotes;

  const onMentionAdd = propOnMentionAdd ?? ((note: MentionedNote) => {
    setLocalMentionedNotes((prev) =>
      prev.some((n) => n._id === note._id) ? prev : [...prev, note]
    );
  });

  const onMentionRemove = propOnMentionRemove ?? ((noteId: MentionedNote["_id"]) => {
    setLocalMentionedNotes((prev) => prev.filter((n) => n._id !== noteId));
  });

  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);

  const scrollToBottom = useCallback(() => {
    const viewport = viewportRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    viewport?.scrollTo({ top: viewport.scrollHeight, behavior: reduceMotion ? "instant" : "smooth" });
  }, []);

  const handleSend = useCallback(async () => {
    if (!input.trim() || !sessionId || isSending) return;

    const content = input.trim();
    const activeNoteIds = mentionedNotes
      .filter((note) => input.includes(`@${note.title}`))
      .map((note) => note._id);

    setInput("");
    setIsSending(true);

    try {
      await sendMessage({ sessionId, content, noteIds: activeNoteIds.length ? activeNoteIds : undefined });
      activeNoteIds.forEach((id) => onMentionRemove?.(id));
      scrollToBottom();
    } catch {
      toast.error("No se pudo enviar el mensaje");
      setInput(content);
    } finally {
      setIsSending(false);
    }
  }, [input, sessionId, isSending, mentionedNotes, sendMessage, onMentionRemove, scrollToBottom]);

  const handleDelete = useCallback(async () => {
    try {
      await deleteSession({ sessionId });
      navigate("/app/chat");
      toast.success("Sesión eliminada");
    } catch {
      toast.error("No se pudo eliminar la sesión");
    }
  }, [deleteSession, sessionId, navigate]);

  if (session === undefined) {
    return CHAT_SKELETON;
  }

  return (
    <div className="flex flex-1 flex-col min-h-0 bg-background relative">
      <ChatHeader
        title={session?.title ?? ""}
        summary={session?.summary}
        themes={session?.themes}
        onDeleteRequest={() => setDeleteDialogOpen(true)}
      />

      <div className="relative min-h-0 flex-1">
        <div
          ref={viewportRef}
          onScroll={({ currentTarget }) => {
            const { scrollTop, scrollHeight, clientHeight } = currentTarget;
            setShowScrollButton(scrollHeight - scrollTop - clientHeight >= 100);
          }}
          className="h-full overflow-y-auto overscroll-y-contain"
        >
          <div className="h-full">
            <MessageList sessionId={sessionId} />
          </div>
        </div>

        {showScrollButton && (
          <Button
            variant="secondary"
            size="icon"
            onClick={scrollToBottom}
            aria-label="Ir a los últimos mensajes"
            className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 cursor-pointer rounded-full shadow-lg max-md:size-11"
          >
            <ArrowDown aria-hidden="true" className="size-4" />
          </Button>
        )}
      </div>

      <SessionNoteEditsBanner sessionId={sessionId} />

      <MessageComposer
        input={input}
        setInput={setInput}
        handleSend={handleSend}
        isSending={isSending}
        mentionedNotes={mentionedNotes}
        onMentionAdd={onMentionAdd}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar sesión?</AlertDialogTitle>
            <AlertDialogDescription>
              Esto eliminará permanentemente &ldquo;{session?.title}&rdquo; y todos sus mensajes. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

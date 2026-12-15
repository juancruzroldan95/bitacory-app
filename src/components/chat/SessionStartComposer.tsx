import { useRef, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MentionPicker } from "@/components/notes/MentionPicker";
import { useNotes } from "@/hooks/useNotes";
import type { Id } from "@/convex/_generated/dataModel";
import type { MentionedNote } from "@/types/notes";

interface SessionStartComposerProps {
  onSubmit: (content: string, noteIds: Id<"notes">[]) => Promise<void>;
  placeholder?: string;
  mentionedNotes?: MentionedNote[];
  onMentionAdd?: (note: MentionedNote) => void;
  onMentionRemove?: (noteId: MentionedNote["_id"]) => void;
}

const renderHighlightedText = (text: string, notes: MentionedNote[]) => {
  if (!notes.length) return text;

  // Sort notes by title length descending to prevent partial matching
  const sortedNotes = [...notes].sort((a, b) => b.title.length - a.title.length);

  const escapeRegex = (s: string) => s.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
  const pattern = sortedNotes.map((n) => `@${escapeRegex(n.title)}`).join("|");

  if (!pattern) return text;

  const regex = new RegExp(`(${pattern})`, "g");
  const parts = text.split(regex);

  return parts.map((part, index) => {
    const matchingNote = sortedNotes.find((n) => `@${n.title}` === part);
    if (matchingNote) {
      return (
        <span
          key={index}
          className="bg-primary/15 dark:bg-primary/25 rounded px-[3px] -mx-[3px] select-none text-transparent"
        >
          {part}
        </span>
      );
    }
    return (
      <span key={index} className="text-transparent">
        {part}
      </span>
    );
  });
};

export function SessionStartComposer({
  onSubmit,
  placeholder = "¿Qué tenés en mente hoy?",
  mentionedNotes = [],
  onMentionAdd,
}: SessionStartComposerProps) {
  const [input, setInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showMentionPicker, setShowMentionPicker] = useState(false);
  const [mentionQuery, setMentionQuery] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const { notes } = useNotes();

  const noteOptions = useMemo(
    () => (notes ?? []).map((n) => ({ _id: n._id, title: n.title })),
    [notes]
  );

  const handleChange = (value: string) => {
    setInput(value);
    const match = value.match(/@([^@\n]*)$/);
    if (match) {
      setShowMentionPicker(true);
      setMentionQuery(match[1]);
    } else {
      setShowMentionPicker(false);
    }
  };

  const handleMentionSelect = (note: MentionedNote) => {
    const newInput = input.replace(/@[^@\n]*$/, `@${note.title} `);
    setInput(newInput);
    setShowMentionPicker(false);
    setMentionQuery("");
    if (!mentionedNotes.some((n) => n._id === note._id)) {
      onMentionAdd?.(note);
    }
  };

  const handleSubmit = async () => {
    const content = input.trim();
    if (!content || isSubmitting) return;

    // Filter to only include notes whose mention is still present in the input text
    const activeNoteIds = mentionedNotes
      .filter((note) => input.includes(`@${note.title}`))
      .map((note) => note._id);

    setIsSubmitting(true);
    try {
      await onSubmit(content, activeNoteIds);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div aria-busy={isSubmitting} className="relative flex w-full flex-col gap-3 rounded-xl border border-border/80 bg-card p-4 shadow-xs focus-within:border-ring sm:p-5">
      {showMentionPicker && (
        <MentionPicker
          query={mentionQuery}
          notes={noteOptions}
          onSelect={handleMentionSelect}
          onClose={() => setShowMentionPicker(false)}
          placement="bottom"
        />
      )}

      <div className="relative min-w-0">
        <div
          ref={overlayRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 select-none overflow-hidden px-0 py-1 text-base leading-relaxed whitespace-pre-wrap wrap-anywhere text-transparent"
        >
          {renderHighlightedText(input, mentionedNotes)}
        </div>
        <Textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => handleChange(e.target.value)}
          onScroll={(e) => {
            if (overlayRef.current) {
              overlayRef.current.scrollTop = e.currentTarget.scrollTop;
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (!showMentionPicker) handleSubmit();
            }
          }}
          placeholder={placeholder}
          aria-label="Primer mensaje de la sesión"
          aria-describedby="session-composer-hint"
          disabled={isSubmitting}
          className="relative z-10 max-h-48 min-h-20 resize-none border-0 bg-transparent px-0 py-1 text-base leading-relaxed text-foreground shadow-none placeholder:text-muted-foreground focus-visible:ring-0 dark:bg-transparent md:text-base"
          rows={3}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
        <p id="session-composer-hint" className="text-xs text-muted-foreground">
          Escribí @ para mencionar una nota.
        </p>

        <Button
          onClick={handleSubmit}
          disabled={!input.trim() || isSubmitting}
          className="ml-auto gap-1.5 shadow-xs max-md:min-h-11"
        >
          <span>{isSubmitting ? "Iniciando sesión…" : "Comenzar sesión"}</span>
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

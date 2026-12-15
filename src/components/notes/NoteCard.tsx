import { Tag } from "lucide-react";
import { CollectionCard } from "@/components/app/CollectionCard";
import { THERAPEUTIC_TAGS } from "@/constants";
import type { Id } from "@/convex/_generated/dataModel";

interface NoteCardProps {
  note: {
    _id: Id<"notes">;
    updatedAt: number;
    title: string;
    body: string;
    tags?: string[];
  };
  isBookmarked: boolean;
  onToggleBookmark: (noteId: Id<"notes">) => void;
  onRename: (id: Id<"notes">, title: string) => void;
  onDelete: (id: Id<"notes">, title: string) => void;
  onTagClick: (tag: string) => void;
}

const tagLabels = new Map<string, string>(THERAPEUTIC_TAGS.map(({ slug, label }) => [slug, label]));

export function NoteCard({ note, isBookmarked, onToggleBookmark, onRename, onDelete, onTagClick }: NoteCardProps) {
  const tags = [...new Set(note.tags?.map((tag) => tag.trim().toLowerCase()).filter(Boolean))];
  const preview = note.body
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#*`~_]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return (
    <CollectionCard
      title={note.title || "Nota sin título"}
      to={`/app/notes/${note._id}`}
      preview={preview || "Esta nota todavía está vacía."}
      timestamp={note.updatedAt}
      bookmarked={isBookmarked}
      onBookmark={() => onToggleBookmark(note._id)}
      onRename={() => onRename(note._id, note.title)}
      onDelete={() => onDelete(note._id, note.title)}
    >
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onTagClick(tag)}
              className="relative z-10 inline-flex min-h-7 max-w-full items-center gap-1 rounded-full border border-border/60 bg-muted/40 px-2.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring max-md:min-h-9"
            >
              <Tag aria-hidden="true" className="size-3 shrink-0" />
              <span className="truncate">{tagLabels.get(tag) ?? tag}</span>
            </button>
          ))}
        </div>
      )}
    </CollectionCard>
  );
}

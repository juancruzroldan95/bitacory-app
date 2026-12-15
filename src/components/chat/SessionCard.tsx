import { CollectionCard } from "@/components/app/CollectionCard";
import { Badge } from "@/components/ui/badge";
import type { Id } from "@/convex/_generated/dataModel";

interface SessionCardProps {
  session: {
    _id: Id<"sessions">;
    _creationTime: number;
    title: string;
    summary?: string;
    themes?: string[];
  };
  isBookmarked: boolean;
  onToggleBookmark: (sessionId: Id<"sessions">) => void;
  onRename: (id: Id<"sessions">, title: string) => void;
  onDelete: (id: Id<"sessions">, title: string) => void;
}

export function SessionCard({ session, isBookmarked, onToggleBookmark, onRename, onDelete }: SessionCardProps) {
  const theme = session.themes?.find((value) => value.trim())?.trim();

  return (
    <CollectionCard
      title={session.title || "Sesión sin título"}
      to={`/app/chat/${session._id}`}
      preview={session.summary?.trim() || "Esta sesión todavía no tiene un resumen."}
      timestamp={session._creationTime}
      bookmarked={isBookmarked}
      onBookmark={() => onToggleBookmark(session._id)}
      onRename={() => onRename(session._id, session.title)}
      onDelete={() => onDelete(session._id, session.title)}
    >
      {theme && (
        <Badge variant="outline" className="max-w-full border-border/60 bg-muted/40 px-2.5 font-normal text-muted-foreground">
          <span className="truncate" title={theme}>{theme}</span>
        </Badge>
      )}
    </CollectionCard>
  );
}

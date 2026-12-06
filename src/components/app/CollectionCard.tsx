import type { ReactNode } from "react";
import { Bookmark, CalendarDays, EllipsisVertical, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CollectionCardProps {
  title: string;
  to: string;
  preview: string;
  timestamp: number;
  children?: ReactNode;
  bookmarked: boolean;
  onBookmark: () => void;
  onRename: () => void;
  onDelete: () => void;
}

const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });
const actionClass = "size-8 text-muted-foreground max-md:size-11";

export function CollectionCard({
  title, to, preview, timestamp, children, bookmarked, onBookmark, onRename, onDelete,
}: CollectionCardProps) {
  const date = new Date(timestamp);

  return (
    <article className="relative flex min-w-0 flex-col rounded-xl border border-border/80 bg-card p-5 text-card-foreground shadow-xs transition-colors hover:border-primary/40 focus-within:border-primary/40">
      <div className="-mt-2 -mr-2 flex min-h-9 items-center justify-between gap-2">
        <time dateTime={date.toISOString()} className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarDays aria-hidden="true" className="size-3.5 shrink-0" />
          {dateFormatter.format(date)}
        </time>
        <div className="relative z-10 flex shrink-0 items-center">
          <Button variant="ghost" size="icon" className={actionClass} aria-label={`Marcador de ${title}`} aria-pressed={bookmarked} onClick={onBookmark}>
            <Bookmark aria-hidden="true" className={bookmarked ? "fill-current text-primary dark:text-teal-400" : ""} />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className={actionClass} aria-label={`Opciones de ${title}`}>
                <EllipsisVertical aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={onRename}>
                <Pencil aria-hidden="true" />
                Renombrar
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={onDelete}>
                <Trash2 aria-hidden="true" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <h3 className="mt-2 font-heading text-lg leading-snug font-semibold tracking-tight">
        <Link to={to} title={title} className="line-clamp-2 wrap-anywhere rounded-sm outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring">
          {title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-3 font-serif text-sm leading-relaxed wrap-anywhere text-muted-foreground">{preview}</p>
      {children && <div className="mt-auto pt-3">{children}</div>}
    </article>
  );
}

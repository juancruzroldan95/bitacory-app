import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { ChevronDown, ListFilter, NotebookPen, Plus } from "lucide-react";
import { AppPageBody, AppPageHeader } from "@/components/app/AppPage";
import { CollectionEmpty, CollectionGrid, CollectionLoading, CollectionSearch } from "@/components/app/AppCollection";
import { THERAPEUTIC_TAGS } from "@/constants";
import { Button } from "@/components/ui/button";
import { useNotes } from "@/hooks/useNotes";
import { Templates } from "@/components/journal/Templates";
import { NoteCard } from "@/components/notes/NoteCard";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { Id } from "@/convex/_generated/dataModel";

const getTagLabel = (tag: string) => THERAPEUTIC_TAGS.find(({ slug }) => slug === tag)?.label ?? tag;

export const NotesPage = () => {
  const { notes, createNote, updateNote, removeNote } = useNotes();
  const navigate = useNavigate();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [limit, setLimit] = useState(6);
  const [isCreating, setIsCreating] = useState(false);
  const [bookmarkedNotes, setBookmarkedNotes] = useState<Record<string, boolean>>({});

  // Actions State
  const [noteToRename, setNoteToRename] = useState<{ id: Id<"notes">; title: string } | null>(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [noteToDelete, setNoteToDelete] = useState<{ id: Id<"notes">; title: string } | null>(null);

  const [choosing, setChoosing] = useState(false);
  const handleCreate = async (data: { title: string; prompt?: string; revisit?: string }) => {
    if (isCreating) return;
    setIsCreating(true);
    try {
      const noteId = await createNote({ ...data, body: "" });
      navigate(`/app/notes/${noteId}`);
    } catch {
      toast.error("No se pudo crear la nota");
    } finally {
      setIsCreating(false);
    }
  };

  const handleRenameOpen = (id: Id<"notes">, title: string) => {
    setNoteToRename({ id, title });
    setRenameTitle(title);
  };

  const handleRenameSubmit = async () => {
    if (!noteToRename) return;
    if (!renameTitle.trim()) {
      toast.error("El título no puede estar vacío");
      return;
    }
    try {
      await updateNote({ noteId: noteToRename.id, title: renameTitle.trim() });
      setNoteToRename(null);
      toast.success("Nota renombrada");
    } catch {
      toast.error("No se pudo renombrar la nota");
    }
  };

  const handleDeleteSubmit = async () => {
    if (!noteToDelete) return;
    try {
      await removeNote({ noteId: noteToDelete.id });
      setNoteToDelete(null);
      toast.success("Nota eliminada");
    } catch {
      toast.error("No se pudo eliminar la nota");
    }
  };

  const toggleBookmark = (noteId: Id<"notes">) => {
    setBookmarkedNotes((prev) => ({
      ...prev,
      [noteId]: !prev[noteId],
    }));
    toast.success(
      bookmarkedNotes[noteId]
        ? "Eliminado de marcadores"
        : "Guardado en marcadores"
    );
  };

  const allTags = useMemo(() => {
    const tags = notes?.flatMap((note) => note.tags ?? []) ?? [];
    return [...new Set(tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean))];
  }, [notes]);

  const query = searchQuery.trim().toLowerCase();
  const hasFilters = Boolean(query || selectedTag);
  const filteredNotes = useMemo(() => {
    return notes?.filter((note) => {
      const tags = note.tags?.map((tag) => tag.trim().toLowerCase()) ?? [];
      return (!selectedTag || tags.includes(selectedTag)) && (
        !query ||
        note.title.toLowerCase().includes(query) ||
        note.body.toLowerCase().includes(query) ||
        tags.some((tag) => tag.includes(query) || getTagLabel(tag).toLowerCase().includes(query))
      );
    }) ?? [];
  }, [notes, query, selectedTag]);

  const selectTag = (tag: string | null) => {
    setSelectedTag(tag);
    setLimit(6);
  };

  return (
    <>
      <AppPageHeader
        icon={NotebookPen}
        title="Notas"
        description="Tu espacio para escribir, ordenar ideas y volver a tus reflexiones."
        action={
          <Button onClick={() => setChoosing(true)} disabled={isCreating} className="gap-1.5 shadow-xs max-md:min-h-11">
            <Plus aria-hidden="true" />
            Nueva nota
          </Button>
        }
      />

      {choosing && <Templates busy={isCreating} close={() => setChoosing(false)} create={handleCreate} />}
      <AppPageBody>
        <section aria-labelledby="notes-collection" className="space-y-4">
          <h2 id="notes-collection" className="sr-only">Tus notas</h2>
          <div className="flex flex-wrap items-center gap-2">
            <CollectionSearch
              label="Buscar notas"
              value={searchQuery}
              onChange={(value) => {
                setSearchQuery(value);
                setLimit(6);
              }}
              className="flex-1 basis-40 sm:max-w-80"
            />
            {(allTags.length > 0 || selectedTag) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant={selectedTag ? "secondary" : "outline"}
                    aria-label={selectedTag ? `Filtrar por etiqueta: ${getTagLabel(selectedTag)}` : "Filtrar por etiqueta"}
                    className="max-w-full justify-start gap-2 max-md:min-h-10"
                  >
                    <ListFilter aria-hidden="true" />
                    <span className="truncate">{selectedTag ? getTagLabel(selectedTag) : "Etiquetas"}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="max-h-72 overflow-y-auto">
                  <DropdownMenuRadioGroup value={selectedTag ?? ""} onValueChange={(value) => selectTag(value || null)}>
                    <DropdownMenuRadioItem value="">Todas las etiquetas</DropdownMenuRadioItem>
                    {allTags.map((tag) => (
                      <DropdownMenuRadioItem key={tag} value={tag}>{getTagLabel(tag)}</DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {notes === undefined ? (
            <CollectionLoading label="Cargando notas…" />
          ) : filteredNotes.length === 0 ? (
            <CollectionEmpty
              icon={NotebookPen}
              title={hasFilters ? "No encontramos notas" : "Todavía no tenés notas"}
              description={hasFilters
                ? "Probá con otras palabras o elegí otra etiqueta."
                : "Escribí sobre tu día o guardá algo que quieras retomar en una sesión."}
              action={hasFilters ? (
                <Button variant="outline" onClick={() => {
                  setSearchQuery("");
                  selectTag(null);
                }}>
                  Limpiar filtros
                </Button>
              ) : (
                <Button onClick={() => setChoosing(true)} disabled={isCreating}><Plus aria-hidden="true" />Crear mi primera nota</Button>
              )}
            />
          ) : (
            <>
              <CollectionGrid>
                {filteredNotes.slice(0, limit).map((note) => (
                  <NoteCard
                    key={note._id}
                    note={note}
                    isBookmarked={!!bookmarkedNotes[note._id]}
                    onToggleBookmark={toggleBookmark}
                    onRename={handleRenameOpen}
                    onDelete={(id, title) => setNoteToDelete({ id, title })}
                    onTagClick={selectTag}
                  />
                ))}
              </CollectionGrid>
              {filteredNotes.length > limit && (
                <div className="flex justify-center">
                  <Button variant="outline" onClick={() => setLimit((current) => current + 6)} className="max-md:min-h-11">
                    Mostrar más notas
                    <ChevronDown aria-hidden="true" />
                  </Button>
                </div>
              )}
            </>
          )}
        </section>
      </AppPageBody>

      {/* Rename Dialog */}
      <Dialog open={noteToRename !== null} onOpenChange={(open) => !open && setNoteToRename(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Renombrar reflexión</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              value={renameTitle}
              onChange={(e) => setRenameTitle(e.target.value)}
              aria-label="Título de la nota"
              placeholder="Título de la nota"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleRenameSubmit();
                }
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNoteToRename(null)}>Cancelar</Button>
            <Button onClick={handleRenameSubmit}>Guardar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Alert Dialog */}
      <AlertDialog open={noteToDelete !== null} onOpenChange={(open) => !open && setNoteToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar reflexión?</AlertDialogTitle>
            <AlertDialogDescription>
              Esto eliminará permanentemente &ldquo;{noteToDelete?.title}&rdquo;. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteSubmit}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export default NotesPage;

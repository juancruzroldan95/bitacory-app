import { useState } from "react";
import { toast } from "sonner";
import { ChevronDown, MessageCircle } from "lucide-react";
import { AppPageBody, AppPageHeader } from "@/components/app/AppPage";
import { CollectionEmpty, CollectionGrid, CollectionLoading, CollectionSearch } from "@/components/app/AppCollection";
import { Button } from "@/components/ui/button";
import { useSessions } from "@/hooks/useSessions";
import { HomeComposer } from "@/components/chat/HomeComposer";
import { SessionCard } from "@/components/chat/SessionCard";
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

export const SessionsPage = () => {
  const { sessions, renameSession, deleteSession } = useSessions();

  const [limit, setLimit] = useState(6);
  const [searchQuery, setSearchQuery] = useState("");
  const [bookmarkedSessions, setBookmarkedSessions] = useState<Record<string, boolean>>({});
  const [sessionToRename, setSessionToRename] = useState<{ id: Id<"sessions">; title: string } | null>(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [sessionToDelete, setSessionToDelete] = useState<{ id: Id<"sessions">; title: string } | null>(null);

  const handleRenameOpen = (id: Id<"sessions">, title: string) => {
    setSessionToRename({ id, title });
    setRenameTitle(title);
  };

  const handleRenameSubmit = async () => {
    if (!sessionToRename) return;
    if (!renameTitle.trim()) {
      toast.error("El título no puede estar vacío");
      return;
    }
    try {
      await renameSession({ sessionId: sessionToRename.id, title: renameTitle.trim() });
      setSessionToRename(null);
      toast.success("Sesión renombrada");
    } catch {
      toast.error("No se pudo renombrar la sesión");
    }
  };

  const handleDeleteSubmit = async () => {
    if (!sessionToDelete) return;
    try {
      await deleteSession({ sessionId: sessionToDelete.id });
      setSessionToDelete(null);
      toast.success("Sesión eliminada");
    } catch {
      toast.error("No se pudo eliminar la sesión");
    }
  };

  const toggleBookmark = (sessionId: Id<"sessions">) => {
    setBookmarkedSessions((prev) => ({
      ...prev,
      [sessionId]: !prev[sessionId],
    }));
    toast.success(
      bookmarkedSessions[sessionId]
        ? "Eliminado de marcadores"
        : "Guardado en marcadores"
    );
  };

  const query = searchQuery.trim().toLowerCase();
  const filteredSessions = sessions?.filter((session) =>
    !query ||
    session.title.toLowerCase().includes(query) ||
    session.summary?.toLowerCase().includes(query) ||
    session.themes?.some((theme) => theme.toLowerCase().includes(query)),
  ) ?? [];

  return (
    <>
      <AppPageHeader
        icon={MessageCircle}
        title="Sesiones"
        description="Conversá con la IA y retomá lo que exploraste en sesiones anteriores."
      />

      <AppPageBody>
        <section aria-labelledby="new-session" className="max-w-3xl space-y-3">
          <h2 id="new-session" className="font-heading text-lg font-semibold">Nueva sesión</h2>
          <HomeComposer />
        </section>

        <section aria-labelledby="session-history" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 id="session-history" className="font-heading text-lg font-semibold">Historial de sesiones</h2>
            <CollectionSearch
              label="Buscar sesiones"
              value={searchQuery}
              onChange={(value) => {
                setSearchQuery(value);
                setLimit(6);
              }}
              className="sm:w-64"
            />
          </div>

          {sessions === undefined ? (
            <CollectionLoading label="Cargando sesiones…" />
          ) : filteredSessions.length === 0 ? (
            <CollectionEmpty
              icon={MessageCircle}
              title={query ? "No encontramos sesiones" : "Todavía no tenés sesiones"}
              description={query
                ? "Probá con otro título, tema o palabra del resumen."
                : "Escribí un mensaje arriba para empezar tu primera conversación."}
              action={query && <Button variant="outline" onClick={() => setSearchQuery("")}>Limpiar búsqueda</Button>}
            />
          ) : (
            <>
              <CollectionGrid>
                {filteredSessions.slice(0, limit).map((session) => (
                  <SessionCard
                    key={session._id}
                    session={session}
                    isBookmarked={!!bookmarkedSessions[session._id]}
                    onToggleBookmark={toggleBookmark}
                    onRename={handleRenameOpen}
                    onDelete={(id, title) => setSessionToDelete({ id, title })}
                  />
                ))}
              </CollectionGrid>
              {filteredSessions.length > limit && (
                <div className="flex justify-center">
                  <Button variant="outline" onClick={() => setLimit((current) => current + 6)} className="max-md:min-h-11">
                    Mostrar más sesiones
                    <ChevronDown aria-hidden="true" />
                  </Button>
                </div>
              )}
            </>
          )}
        </section>
      </AppPageBody>

      {/* Rename Dialog */}
      <Dialog open={sessionToRename !== null} onOpenChange={(open) => !open && setSessionToRename(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Renombrar sesión</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              value={renameTitle}
              onChange={(e) => setRenameTitle(e.target.value)}
              aria-label="Título de la sesión"
              placeholder="Título de la sesión"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleRenameSubmit();
                }
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSessionToRename(null)}>Cancelar</Button>
            <Button onClick={handleRenameSubmit}>Guardar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Alert Dialog */}
      <AlertDialog open={sessionToDelete !== null} onOpenChange={(open) => !open && setSessionToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar sesión?</AlertDialogTitle>
            <AlertDialogDescription>
              Esto eliminará permanentemente la sesión &ldquo;{sessionToDelete?.title}&rdquo; y todo su historial de mensajes. Esta acción no se puede deshacer.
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

export default SessionsPage;

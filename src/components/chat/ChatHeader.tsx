import { useState } from "react";
import { BookOpen, MessageCircle, MoreVertical, Trash } from "lucide-react";
import { AppPageHeader } from "@/components/app/AppPage";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

interface ChatHeaderProps {
  title: string;
  summary?: string;
  themes?: string[];
  onDeleteRequest: () => void;
}

export function ChatHeader({ title, summary, themes, onDeleteRequest }: ChatHeaderProps) {
  const [summaryOpen, setSummaryOpen] = useState(false);

  return (
    <>
      <AppPageHeader
        icon={MessageCircle}
        title={title || "Sesión"}
        back={{ to: "/app/chat", label: "Volver a Sesiones" }}
        action={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 app-mobile:size-11"
                aria-label="Opciones de sesión"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {summary && (
                <>
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onSelect={() => setSummaryOpen(true)}
                  >
                    <BookOpen className="mr-2 h-4 w-4" />
                    Resumen de sesión
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem
                className="text-destructive focus:text-destructive cursor-pointer"
                onSelect={(e) => {
                  e.preventDefault();
                  onDeleteRequest();
                }}
              >
                <Trash className="mr-2 h-4 w-4" />
                Eliminar sesión
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />

      {summary && (
        <Sheet open={summaryOpen} onOpenChange={setSummaryOpen}>
          <SheetContent side="right" className="w-[90vw] sm:max-w-md flex flex-col">
            <SheetHeader>
              <SheetTitle>Resumen de sesión</SheetTitle>
              <SheetDescription className="sr-only">
                Resumen y temas identificados en esta sesión
              </SheetDescription>
            </SheetHeader>
            <div className="flex flex-col gap-4 px-4 pb-4 overflow-y-auto">
              <p className="font-serif text-sm leading-relaxed text-muted-foreground">{summary}</p>
              {themes && themes.length > 0 && (
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-medium text-muted-foreground">Temas identificados</p>
                  <div className="flex flex-wrap gap-1.5">
                    {themes.map((theme) => (
                      <Badge key={theme} variant="secondary" className="text-xs">
                        {theme}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </>
  );
}

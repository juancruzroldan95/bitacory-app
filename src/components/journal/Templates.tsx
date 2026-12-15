import { useState } from "react";
import { templates } from "@/convex/journalContent";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { localDay, shift } from "./dates";

export function Templates({
  close,
  create,
  busy,
}: {
  close: () => void;
  create: (data: { title: string; prompt?: string; revisit?: string }) => void;
  busy: boolean;
}) {
  const [letter, setLetter] = useState<(typeof templates)[number]>();
  const [date, setDate] = useState("");
  const tomorrow = shift(localDay(new Date()), 1);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent className="max-h-[85dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {letter ? "Carta a mi yo del futuro" : "Nueva nota"}
          </DialogTitle>
          <DialogDescription>
            {letter
              ? "Elegí cuándo querés volver a verla en Hoy. Siempre vas a poder leerla en Notas."
              : "Escribí libremente o elegí una guía para empezar."}
          </DialogDescription>
        </DialogHeader>
        {letter ? (
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              create({
                title: letter.title,
                prompt: letter.prompt,
                revisit: date,
              });
            }}
          >
            <label>
              Volver a leer el
              <Input
                className="mt-2"
                type="date"
                min={tomorrow}
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <Button disabled={busy || date < tomorrow}>
              Escribir mi carta
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setLetter(undefined)}
            >
              Volver a las plantillas
            </Button>
          </form>
        ) : (
          <div className="grid gap-1">
            <Button
              className="mb-2 h-11"
              disabled={busy}
              onClick={() => create({ title: "Nueva reflexión" })}
            >
              Escritura libre
            </Button>
            {templates.map((item) => (
              <button
                key={item.title}
                className="rounded-xl px-3 py-2 text-left hover:bg-muted focus-visible:outline-ring"
                disabled={busy}
                onClick={() => (item.future ? setLetter(item) : create(item))}
              >
                <span className="block font-semibold">{item.title}</span>
                <span className="text-foreground/75">
                  {item.prompt.split("\n")[0]}
                </span>
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

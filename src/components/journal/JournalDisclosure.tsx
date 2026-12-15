import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export function JournalDisclosure({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="text-sm">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="group/disclosure flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-2 text-left font-medium transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring aria-expanded:text-primary"
      >
        {label}
        <ChevronDown
          aria-hidden="true"
          className="journal-chevron size-4 shrink-0 group-aria-expanded/disclosure:rotate-180 motion-safe:transition-transform motion-safe:duration-300"
        />
      </button>
      <div id={panelId} className="journal-disclosure" data-state={open ? "open" : "closed"} inert={!open}>
        <div className="min-h-0 overflow-hidden">
          <div className="px-2 pb-2">{children}</div>
        </div>
      </div>
    </div>
  );
}

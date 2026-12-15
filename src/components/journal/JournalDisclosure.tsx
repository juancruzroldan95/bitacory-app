import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Collapsible } from "radix-ui";

export function JournalDisclosure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Collapsible.Root className="text-sm">
      <Collapsible.Trigger className="group/disclosure flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-2 text-left font-medium transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring data-[state=open]:text-primary">
        {label}
        <ChevronDown
          aria-hidden="true"
          className="journal-chevron size-4 shrink-0 group-data-[state=open]/disclosure:rotate-180 motion-safe:transition-transform motion-safe:duration-200"
        />
      </Collapsible.Trigger>
      <Collapsible.Content className="journal-disclosure overflow-hidden">
        <div className="px-2 pb-2">{children}</div>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}

import type { ReactNode } from "react";
import { Search, type LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/utils/utils";

export function CollectionSearch({ label, value, onChange, className }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("relative min-w-0", className)}>
      <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label={label}
        placeholder={`${label}…`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 border-border/80 bg-card pl-8 md:h-9 md:text-sm"
      />
    </div>
  );
}

export function CollectionGrid({ children }: { children: ReactNode }) {
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-4 @min-[36rem]:grid-cols-2 @min-[58rem]:grid-cols-3">{children}</div>
    </div>
  );
}

export function CollectionLoading({ label }: { label: string }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <CollectionGrid>
        {[0, 1, 2].map((key) => (
          <div key={key} aria-hidden="true" className="space-y-3 rounded-xl border border-border/60 bg-card p-5">
            <Skeleton className="h-5 w-20 motion-reduce:animate-none" />
            <Skeleton className="h-5 w-2/3 motion-reduce:animate-none" />
            <Skeleton className="h-4 w-full motion-reduce:animate-none" />
            <Skeleton className="h-4 w-3/4 motion-reduce:animate-none" />
          </div>
        ))}
      </CollectionGrid>
    </div>
  );
}

export function CollectionEmpty({ icon: Icon, title, description, action }: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/60 px-5 py-10 text-center sm:py-12">
      <div className="mb-3 rounded-full bg-primary/10 p-3 text-primary dark:text-teal-400">
        <Icon aria-hidden="true" className="size-6" />
      </div>
      <p className="font-heading text-lg font-semibold">{title}</p>
      <p className="mt-1 max-w-md font-serif text-sm leading-relaxed text-muted-foreground">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

import type { ReactNode } from "react";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/utils/utils";

interface AppHeaderProps {
  children: ReactNode;
  action?: ReactNode;
  back?: { to: string; label: string };
}

export function AppHeader({ children, action, back }: AppHeaderProps) {
  return (
    <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border/60 bg-background px-4 py-4 sm:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        {back ? (
          <Button asChild variant="ghost" size="icon" className="-ml-2 shrink-0 max-md:size-11">
            <Link to={back.to} aria-label={back.label}>
              <ArrowLeft aria-hidden="true" className="size-5" />
            </Link>
          </Button>
        ) : (
          <SidebarTrigger aria-label="Mostrar u ocultar la barra lateral" className="shrink-0 app-mobile:hidden" />
        )}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

interface AppPageHeaderProps extends Omit<AppHeaderProps, "children"> {
  icon: LucideIcon;
  title: string;
  description?: string;
}

export function AppPageHeader({ icon: Icon, title, description, ...headerProps }: AppPageHeaderProps) {
  return (
    <AppHeader {...headerProps}>
      <h1 className="flex items-center gap-2 font-heading text-xl font-semibold tracking-tight sm:text-2xl">
        <Icon aria-hidden="true" className="size-5 shrink-0 text-primary sm:size-6 dark:text-teal-400" />
        <span className="truncate" title={title}>{title}</span>
      </h1>
      {description && (
        <p className="mt-0.5 hidden font-serif text-xs text-muted-foreground sm:block">{description}</p>
      )}
    </AppHeader>
  );
}

export function AppPageBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-y-contain p-4 sm:p-6", className)}>
      {children}
    </div>
  );
}

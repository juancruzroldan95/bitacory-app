import { Ellipsis } from "lucide-react";
import { NavLink, useMatch } from "react-router";
import { aboutNavigation, primaryNavigation } from "./appNavigation";
import { NavUser } from "./NavUser";

const itemClass =
  "flex min-h-12 w-full flex-col items-center justify-center gap-0.5 rounded-xl text-xs max-[360px]:text-[11px] font-medium text-sidebar-foreground/75 outline-none active:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring data-[state=open]:bg-sidebar-accent aria-[current=page]:font-semibold aria-[current=page]:[&_svg]:text-primary aria-[current=page]:text-foreground aria-[current=page]:[&>span:first-child]:bg-sidebar-accent";

const iconClass = "flex h-7 w-12 items-center justify-center rounded-full";

export function MobileNav() {
  const aboutActive = useMatch(aboutNavigation.to);

  return (
    <nav
      aria-label="Navegación principal"
      data-mobile-nav=""
      className="grid shrink-0 grid-cols-5 gap-1 border-t border-sidebar-border bg-sidebar px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
    >
      {primaryNavigation.map(({ to, label, Icon }) => (
        <NavLink key={to} to={to} className={itemClass}>
          <span className={iconClass}>
            <Icon aria-hidden="true" className="size-5" />
          </span>
          <span>{label}</span>
        </NavLink>
      ))}
      <NavUser
        mobileTrigger={
          <button type="button" className={itemClass} aria-current={aboutActive ? "page" : undefined}>
            <span className={iconClass}>
              <Ellipsis aria-hidden="true" className="size-5" />
            </span>
            <span>Más</span>
          </button>
        }
      />
    </nav>
  );
}

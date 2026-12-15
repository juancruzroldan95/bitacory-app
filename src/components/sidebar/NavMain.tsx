import { NavLink } from "react-router";
import { SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { primaryNavigation } from "./appNavigation";

export function NavMain({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu className="px-2 pt-2 gap-1">
          {primaryNavigation.map(({ to, label, Icon }) => (
            <SidebarMenuItem key={to}>
              <SidebarMenuButton asChild className="h-9 aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium aria-[current=page]:[&>svg]:text-primary">
                <NavLink to={to} onClick={onNavigate}>
                  <Icon aria-hidden="true" className="mr-2 size-4" />
                  <span>{label}</span>
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

import { BitacoryLogo } from "@/components/brand/BitacoryLogo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";

import { NavUser } from "@/components/sidebar/NavUser";
import { NavMain } from "@/components/sidebar/NavMain";
import { NavNotes } from "@/components/sidebar/NavNotes";
import { NavSessions } from "@/components/sidebar/NavSessions";

interface SidebarProps {
  onNavigate?: () => void;
}

export function AppSidebar({ onNavigate }: SidebarProps) {
  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2 px-1">
          <BitacoryLogo className="size-6" />
          <span className="font-heading font-semibold text-2xl tracking-tight">Bitacory</span>
        </div>
      </SidebarHeader>

      <SidebarContent className="flex flex-col overflow-hidden">
        <NavMain onNavigate={onNavigate} />
        <NavNotes />
        <NavSessions onNavigate={onNavigate} />
      </SidebarContent>

      <SidebarFooter className="p-4 border-b">
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}

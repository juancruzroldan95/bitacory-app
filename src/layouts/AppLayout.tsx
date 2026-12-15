import { Outlet } from "react-router";
import AuthGuard from "@/components/guards/AuthGuard";
import { AppSidebar } from "@/components/sidebar/AppSidebar";
import { MobileNav } from "@/components/sidebar/MobileNav";
import { SidebarProvider, useSidebar } from "@/components/ui/sidebar";

function AppShell() {
  const { isMobile } = useSidebar();

  return (
    <>
      {!isMobile && <AppSidebar />}
      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background">
        <Outlet />
      </main>
      {isMobile && <MobileNav />}
    </>
  );
}

export const AppLayout = () => {
  return (
    <AuthGuard>
      <SidebarProvider
        data-app-shell=""
        className="h-dvh min-h-0 overflow-hidden pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] has-data-[mobile-nav]:flex-col"
      >
        <AppShell />
      </SidebarProvider>
    </AuthGuard>
  );
};

export default AppLayout;

import { useState, type ReactElement } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { Link, useNavigate } from "react-router";
import { useTheme } from "@/hooks/useTheme";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { McpConnectionEditor } from "@/components/sidebar/McpConnectionEditor";
import { ProfileEditor } from "@/components/sidebar/ProfileEditor";
import { TherapyScheduleEditor } from "@/components/sidebar/TherapyScheduleEditor";
import { ChevronsUpDown, LogOut, Moon, Settings, Sun } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import { cn } from "@/utils/utils";
import { aboutNavigation } from "./appNavigation";

export const NavUser = ({ mobileTrigger }: { mobileTrigger?: ReactElement }) => {
  const { profile } = useProfile();
  const { signOut } = useAuthActions();
  const navigate = useNavigate();
  const { setTheme, resolvedTheme } = useTheme();
  const [profileOpen, setProfileOpen] = useState(false);

  const displayName = profile?.displayName ?? "Usuario";
  const avatarUrl = profile?.avatarUrl ?? undefined;
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {mobileTrigger ?? (
            <button className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Avatar className="h-8 w-8 rounded-lg shrink-0">
                <AvatarImage src={avatarUrl} alt={displayName} />
                <AvatarFallback className="rounded-lg text-xs">{initials}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight min-w-0">
                <span className="truncate font-medium">{displayName}</span>
                {profile?.email && (
                  <span className="truncate text-xs text-muted-foreground">{profile.email}</span>
                )}
              </div>
              <ChevronsUpDown className="ml-auto h-4 w-4 shrink-0 text-muted-foreground" />
            </button>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent
          className={cn("w-56 rounded-lg min-w-56", mobileTrigger && "[&_[role=menuitem]]:min-h-11")}
          side={mobileTrigger ? "top" : "right"}
          align="end"
          sideOffset={4}
        >
          <DropdownMenuLabel className="p-0 font-normal">
            <div className="flex items-center gap-2 px-2 py-2">
              <Avatar className="h-8 w-8 rounded-lg shrink-0">
                <AvatarImage src={avatarUrl} alt={displayName} />
                <AvatarFallback className="rounded-lg text-xs">{initials}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight min-w-0">
                <span className="truncate font-medium">{displayName}</span>
                {profile?.email && (
                  <span className="truncate text-xs text-muted-foreground">{profile.email}</span>
                )}
              </div>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem onSelect={() => setProfileOpen(true)}>
              <Settings className="mr-2 h-4 w-4" />
              Configuración
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            >
              {resolvedTheme === "dark" ? (
                <Sun className="mr-2 h-4 w-4" />
              ) : (
                <Moon className="mr-2 h-4 w-4" />
              )}
              {resolvedTheme === "dark" ? "Modo claro" : "Modo oscuro"}
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => void signOut().then(() => navigate("/auth/login", { replace: true }))}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar sesión
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-lg overflow-y-auto overscroll-y-contain">
          <DialogHeader>
            <DialogTitle>Configuración</DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="profile">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="profile">Perfil</TabsTrigger>
              <TabsTrigger value="therapy">Terapia</TabsTrigger>
              <TabsTrigger value="mcp">Conexiones</TabsTrigger>
            </TabsList>
            <TabsContent value="profile" className="mt-4">
              <ProfileEditor onClose={() => setProfileOpen(false)} />
            </TabsContent>
            <TabsContent value="therapy" className="mt-4">
              <TherapyScheduleEditor onClose={() => setProfileOpen(false)} />
            </TabsContent>
            <TabsContent value="mcp" className="mt-4">
              <McpConnectionEditor />
            </TabsContent>
          </Tabs>
          <Link to={aboutNavigation.to} onClick={() => setProfileOpen(false)} className="flex min-h-11 items-center gap-2 border-t pt-3 text-sm font-medium text-primary hover:underline focus-visible:outline-ring">
            <aboutNavigation.Icon aria-hidden="true" className="size-4" />
            {aboutNavigation.label}
          </Link>
        </DialogContent>
      </Dialog>
    </>
  );
}

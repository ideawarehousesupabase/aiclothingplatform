import { createFileRoute, Outlet, redirect, Link, useRouter, useRouterState } from "@tanstack/react-router";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { LayoutDashboard, Palette, Users, BarChart3, LogOut, Sparkles, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    if (typeof window === "undefined") return { user: null };
    const uid = localStorage.getItem("vyra:uid");
    if (!uid) throw redirect({ to: "/auth" });
    return { user: { uid } };
  },
  component: AppLayout,
});


const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Design Projects", icon: Palette },
  { to: "/community", label: "Community Validation", icon: Users },
  { to: "/insights", label: "Insights", icon: BarChart3 },
] as const;

function AppLayout() {
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [email, setEmail] = useState<string>("");
  const [displayName, setDisplayName] = useState<string>("");

  useEffect(() => {
    const email = localStorage.getItem("vyra:email") ?? "";
    const name = localStorage.getItem("vyra:name") ?? "";
    setEmail(email);
    setDisplayName(name || email.split("@")[0] || "");
  }, []);

  const initial = (displayName || email || "?").trim().charAt(0).toUpperCase();

  async function handleLogout() {
    localStorage.removeItem("vyra:uid");
    localStorage.removeItem("vyra:email");
    localStorage.removeItem("vyra:name");
    router.navigate({ to: "/auth", replace: true });
  }

  const UserMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label="Account menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {initial}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-medium truncate">{displayName || "Account"}</span>
            {email && <span className="text-xs text-muted-foreground truncate">{email}</span>}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="min-h-screen flex w-full bg-background">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 bg-sidebar text-sidebar-foreground flex flex-col transition-transform md:translate-x-0 md:static md:flex",
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="px-6 py-5 border-b border-sidebar-border">
          <Link to="/dashboard" className="flex items-start gap-2 font-bold text-base leading-tight">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground flex-shrink-0">
              <Sparkles className="h-4 w-4" />
            </span>
            <span>AI Clothing<br />Design Platform</span>
          </Link>
          <p className="text-[11px] tracking-widest text-sidebar-foreground/60 mt-2 uppercase">Prompt · Validate · Produce</p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const active = pathname === item.to || pathname.startsWith(item.to + "/");
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 flex items-center justify-between px-4 md:px-8 border-b bg-card">
          <div className="flex items-center gap-2 md:hidden">
            <Button variant="ghost" size="icon" onClick={() => setMobileOpen(!mobileOpen)}>
              <Menu className="h-5 w-5" />
            </Button>
            <span className="font-semibold">AI Clothing Design Platform</span>
          </div>
          <div className="hidden md:block" />
          {UserMenu}
        </header>
        <main className="flex-1 p-4 md:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}


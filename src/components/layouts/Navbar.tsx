import { ROUTES } from "@/app/routes";
import {
  GitCompare,
  Heart,
  Home,
  LayoutGrid,
  Menu,
  Shuffle,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const navItems = [
  { to: `${ROUTES.HOME}`, label: "Home", icon: Home },
  { to: `${ROUTES.POKEDEXPAGE}`, label: "Pokédex", icon: LayoutGrid },
  { to: `${ROUTES.FAVORITES}`, label: "Favorites", icon: Heart },
  { to: `${ROUTES.COMPARE}`, label: "Compare", icon: GitCompare },
  { to: `${ROUTES.RANDOM}`, label: "Random", icon: Shuffle },
  { to: `${ROUTES.TEAM}`, label: "Team Builder", icon: Users },
];

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to={ROUTES.HOME} className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Zap className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold tracking-tight">
              Poké<span className="text-primary">dex</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navItems &&
              navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end
                  className={({ isActive }) =>
                    `flex items-center justify-center gap-1.5 rounded-lg px-3 py-2
                    text-sm font-medium transition-colors 
                    ${
                      isActive
                        ? `bg-primary/10 text-primary`
                        : `ext-muted-foreground hover:bg-accent hover:text-foreground`
                    }`
                  }
                >
                  <Icon className="h-5 w-5" />
                  {label}
                </NavLink>
              ))}
          </nav>

          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 top-16 z-40 bg-background/95 backdrop-blur-sm md:hidden">
          <nav className="flex flex-col gap-1 p-4">
            {navItems.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors",
                  location.pathname === to
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent",
                )}
              >
                <Icon className="h-5 w-5" />
                {label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </>
  );
}

export default Navbar;

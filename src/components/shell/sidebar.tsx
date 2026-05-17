import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { COMMON_FOOTER, NAV } from "./nav-config";
import { PersonaSwitcher } from "./persona-switcher";
import { usePersona } from "@/providers";

export function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const { persona } = usePersona();
  const groups = NAV[persona];

  return (
    <div className="flex h-full flex-col gap-4 px-4 py-5">
      <div className="flex items-center gap-2 px-2">
        <BrandMark />
        <span className="font-display text-lg font-medium tracking-tight">Scholastic</span>
      </div>

      <PersonaSwitcher />

      <Separator />

      <nav
        aria-label="Primary"
        className="flex-1 space-y-5 overflow-y-auto scrollarea-thin pr-1"
      >
        {groups.map((group) => (
          <div key={group.label} className="space-y-1">
            <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/80">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.exact}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        "group flex h-9 items-center justify-between gap-2 rounded-md px-2.5 text-sm transition-colors",
                        isActive
                          ? "bg-card text-foreground shadow-soft"
                          : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
                      )
                    }
                  >
                    <span className="inline-flex items-center gap-2">
                      <item.icon className="h-4 w-4 shrink-0" aria-hidden />
                      {item.label}
                    </span>
                    {item.badge ? (
                      <Badge variant="muted" className="px-1.5 py-0 text-[10px]">
                        {item.badge}
                      </Badge>
                    ) : null}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <ul className="space-y-0.5">
        {COMMON_FOOTER.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  "flex h-9 items-center gap-2 rounded-md px-2.5 text-sm transition-colors",
                  isActive
                    ? "bg-card text-foreground shadow-soft"
                    : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
                )
              }
            >
              <item.icon className="h-4 w-4" aria-hidden />
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>

      <div className="rounded-lg border border-border/70 bg-card/70 p-3">
        <p className="ornament text-[11px]">est. 1962</p>
        <p className="font-display text-sm tracking-tight">Linden Heights Academy</p>
        <p className="text-xs text-muted-foreground">Term 1 — 2025/26</p>
      </div>
    </div>
  );
}

/**
 * Desktop sidebar — visible only on lg+ screens. On smaller viewports the
 * AppLayout renders the SidebarBody inside a Sheet instead.
 */
export function Sidebar() {
  return (
    <aside
      aria-label="Primary navigation"
      className="hidden h-screen w-[252px] shrink-0 flex-col border-r border-border/70 bg-paper/60 paper-grain lg:flex"
    >
      <SidebarBody />
    </aside>
  );
}

function BrandMark() {
  return (
    <span
      aria-hidden
      className="relative grid h-7 w-7 place-items-center rounded-md bg-ink text-cream"
    >
      <span className="font-display text-[15px] font-medium leading-none">S</span>
      <span className="absolute -bottom-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-amber" />
    </span>
  );
}

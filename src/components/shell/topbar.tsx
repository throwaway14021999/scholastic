import { useEffect, useState } from "react";
import { Bell, Menu, Moon, Search, Sun } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { PERSONA_LABELS, useTheme, usePersona } from "@/providers";
import { initials } from "@/lib/utils";
import { useCurrentUser } from "@/hooks/useCurrentUser";

interface TopbarProps {
  onToggleSidebar?: () => void;
}

export function Topbar({ onToggleSidebar }: TopbarProps) {
  const { theme, toggle } = useTheme();
  const { persona } = usePersona();
  const user = useCurrentUser();
  const now = useNow();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border/70 bg-background/85 px-4 backdrop-blur-md md:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onToggleSidebar}
        aria-label="Open navigation"
      >
        <Menu className="h-4 w-4" />
      </Button>

      {/* Mobile: brand mark next to menu so the bar isn't empty */}
      <div className="flex items-center gap-2 md:hidden">
        <span
          aria-hidden
          className="relative grid h-6 w-6 place-items-center rounded-md bg-ink text-cream"
        >
          <span className="font-display text-xs font-medium leading-none">S</span>
          <span className="absolute -bottom-0.5 -right-0.5 h-1 w-1 rounded-full bg-amber" />
        </span>
        <span className="font-display text-sm tracking-tight">Scholastic</span>
      </div>

      <div className="relative hidden flex-1 max-w-md md:block">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          placeholder={`Search ${PERSONA_LABELS[persona].toLowerCase()} surface…`}
          className="pl-9 pr-14"
          aria-label="Search"
        />
        <Kbd className="absolute right-3 top-1/2 -translate-y-1/2">⌘K</Kbd>
      </div>

      <span className="ml-auto hidden text-sm text-muted-foreground sm:inline-flex sm:items-baseline sm:gap-2 md:ml-3">
        <span className="ornament text-[12px]">Today —</span>
        <span className="font-display tracking-tight">{format(now, "MMM d")}</span>
        <span className="font-mono text-xs tabular-nums">{format(now, "HH:mm")}</span>
      </span>

      {/* Mobile search button — opens cmd+k style search (placeholder) */}
      <Button
        variant="ghost"
        size="icon"
        aria-label="Search"
        className="ml-auto md:hidden"
      >
        <Search className="h-4 w-4" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        aria-label="Toggle theme"
        onClick={toggle}
      >
        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Notifications, 3 unread"
            className="relative"
          >
            <Bell className="h-4 w-4" />
            <span
              aria-hidden
              className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-amber"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <DropdownMenuLabel>Notifications</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <div className="space-y-1 p-1">
            <NotificationItem
              title="9-A attendance saved"
              meta="just now"
              body="28 marked present, 1 late, 1 absent."
            />
            <NotificationItem
              title="Quiz scheduled"
              meta="12 min"
              body="Physics — Unit 2 check-in goes live to 10-A at 11:00."
            />
            <NotificationItem
              title="Fee due reminder"
              meta="2 hrs"
              body="14 families' Term 1 invoices are 3 days from due."
              accent="amber"
            />
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="ml-1 flex items-center gap-2 rounded-full pl-1 pr-1 outline-none ring-offset-background hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring sm:pr-2"
            aria-label="Account menu"
          >
            <Avatar className="h-7 w-7">
              <AvatarFallback style={{ backgroundColor: user.avatarColor }} className="text-foreground/80">
                {initials(user.name)}
              </AvatarFallback>
            </Avatar>
            <span className="hidden text-left lg:block">
              <span className="block text-xs font-medium leading-4">{user.name}</span>
              <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">
                {(user as { title?: string }).title ?? PERSONA_LABELS[persona]}
              </span>
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Profile & preferences</DropdownMenuItem>
          <DropdownMenuItem>Keyboard shortcuts</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Sign out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}

function NotificationItem({
  title,
  meta,
  body,
  accent,
}: {
  title: string;
  meta: string;
  body: string;
  accent?: "amber" | "teal" | "rose";
}) {
  const accentClass =
    accent === "amber"
      ? "border-amber/40 bg-amber/5"
      : accent === "rose"
      ? "border-rose/40 bg-rose/5"
      : "border-border/80";
  return (
    <div className={`rounded-md border ${accentClass} p-2.5`}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-medium">{title}</p>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{meta}</span>
      </div>
      <p className="mt-0.5 text-xs text-muted-foreground">{body}</p>
    </div>
  );
}

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

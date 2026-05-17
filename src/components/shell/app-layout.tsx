import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import { Sidebar, SidebarBody } from "./sidebar";
import { Topbar } from "./topbar";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

// In-memory scroll cache. Persists across the session but not reloads — which
// matches user expectation (back returns to where you were).
const scrollCache = new Map<string, number>();

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navType = useNavigationType();
  const mainRef = useRef<HTMLElement>(null);
  const prevPathRef = useRef<string>(location.pathname);

  // Record scroll position before leaving a page
  useEffect(() => {
    const handleScroll = () => {
      scrollCache.set(prevPathRef.current, window.scrollY);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    // Capture scroll for the path we're leaving
    scrollCache.set(prevPathRef.current, window.scrollY);
    prevPathRef.current = location.pathname;
    setMobileOpen(false);

    // POP (back/forward) → restore prior scroll; PUSH/REPLACE → top
    if (navType === "POP") {
      const y = scrollCache.get(location.pathname) ?? 0;
      window.scrollTo({ top: y, behavior: "auto" });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }

    // Move focus to <main> on route change so screen reader narration restarts
    // at the new page. tabIndex=-1 on <main> makes this possible.
    mainRef.current?.focus({ preventScroll: true });
  }, [location.pathname, navType]);

  return (
    <div className="flex min-h-dvh bg-background">
      {/* Skip link must be the first focusable thing in the DOM so keyboard
         users hit it before tabbing through the sidebar. */}
      <a
        href="#main"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-50 focus-visible:rounded-md focus-visible:bg-card focus-visible:px-3 focus-visible:py-1.5 focus-visible:text-sm focus-visible:shadow-card"
      >
        Skip to content
      </a>

      <Sidebar />

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          className="w-[280px] bg-paper/95 paper-grain p-0 sm:max-w-[320px]"
          aria-describedby="mobile-nav-description"
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription id="mobile-nav-description" className="sr-only">
            Browse the app. Tap any link to navigate; tap outside or press
            Escape to close.
          </SheetDescription>
          <SidebarBody onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <Topbar onToggleSidebar={() => setMobileOpen(true)} />
        <main
          id="main"
          ref={mainRef}
          tabIndex={-1}
          key={location.pathname}
          className={cn(
            "flex-1 px-4 pb-16 pt-5 focus:outline-none sm:px-6 sm:pt-6 md:px-8 lg:px-10",
            "animate-fade-in",
          )}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}

import * as React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

export type BreadcrumbItem = {
  label: string;
  to?: string;
};

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
  /** Show a tiny home icon prefix. */
  showHome?: boolean;
}

/**
 * Breadcrumb — for deep pages like `/admin/students/:id` and quiz detail surfaces.
 * Renders as a real `<nav aria-label="Breadcrumb">` with `<ol>` per WCAG.
 * Mobile collapses middle segments to "…" so it stays one line.
 */
export function Breadcrumb({ items, className, showHome = false }: BreadcrumbProps) {
  // Collapse middle when more than 3 items on small screens
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("text-xs text-muted-foreground", className)}
    >
      <ol className="flex flex-wrap items-center gap-1">
        {showHome ? (
          <>
            <li>
              <Link
                to="/"
                aria-label="Home"
                className="inline-flex items-center rounded-sm px-0.5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Home className="h-3 w-3" />
              </Link>
            </li>
            {items.length > 0 ? <Separator /> : null}
          </>
        ) : null}
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          const isMiddleSmall = !isLast && i > 0 && items.length > 3;
          return (
            <React.Fragment key={`${item.label}-${i}`}>
              <li
                className={cn(
                  isMiddleSmall && "hidden sm:inline",
                )}
              >
                {item.to && !isLast ? (
                  <Link
                    to={item.to}
                    className="rounded-sm px-0.5 ornament normal-case tracking-normal hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    className={cn(
                      "px-0.5",
                      isLast && "font-medium text-foreground",
                    )}
                    aria-current={isLast ? "page" : undefined}
                  >
                    {item.label}
                  </span>
                )}
              </li>
              {!isLast ? <Separator hideMiddle={isMiddleSmall} /> : null}
              {/* Mobile collapse indicator after the first item if many */}
              {i === 0 && items.length > 3 ? (
                <li className="sm:hidden" aria-hidden>
                  <span className="px-0.5">…</span>
                </li>
              ) : null}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

function Separator({ hideMiddle = false }: { hideMiddle?: boolean }) {
  return (
    <li
      aria-hidden
      className={cn(
        "inline-flex items-center text-muted-foreground/60",
        hideMiddle && "hidden sm:inline-flex",
      )}
    >
      <ChevronRight className="h-3 w-3" />
    </li>
  );
}

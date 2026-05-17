import * as React from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  trend?: { value: string; tone?: "sage" | "rose" | "amber" | "muted" };
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

export function StatCard({ label, value, trend, hint, icon, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "group rounded-lg border border-border/80 bg-card p-5 shadow-card",
        // UX Pro Max §7: subtle hover lift with spring physics, ≤200ms
        "transition-[transform,box-shadow] duration-200 ease-spring",
        "hover:-translate-y-px hover:shadow-[0_10px_28px_-12px_hsl(var(--ink)/0.16)]",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
          {label}
        </p>
        {icon ? <span className="text-muted-foreground/80">{icon}</span> : null}
      </div>
      <div className="mt-3 flex items-baseline gap-3">
        <span className="font-display text-3xl tracking-tight tabular-nums transition-colors duration-200">
          {value}
        </span>
        {trend ? (
          <span
            className={cn(
              "text-xs tabular-nums",
              trend.tone === "rose" && "text-rose-deep",
              trend.tone === "amber" && "text-amber-deep",
              trend.tone === "muted" && "text-muted-foreground",
              (!trend.tone || trend.tone === "sage") && "text-sage-deep",
            )}
          >
            {trend.value}
          </span>
        ) : null}
      </div>
      {hint ? <p className="mt-2 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

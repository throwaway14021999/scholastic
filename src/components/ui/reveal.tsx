import * as React from "react";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  /** Translate-Y distance to animate from. Default 12px. */
  from?: "below" | "above" | "left" | "right";
  className?: string;
  /** Render as a different element. Default div. */
  as?: keyof JSX.IntrinsicElements;
}

/**
 * Reveal-on-scroll wrapper. Uses IntersectionObserver. Respects
 * prefers-reduced-motion (renders immediately, no animation).
 *
 * Composition rule (UX Pro Max §7 stagger-sequence): use 30–50ms delay
 * between siblings. Caller passes `delay={i * 40}` from a map.
 */
export function Reveal({
  children,
  delay = 0,
  from = "below",
  className,
  as = "div",
}: RevealProps) {
  const ref = React.useRef<HTMLElement>(null);
  const [shown, setShown] = React.useState(false);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setShown(true);
            io.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const hiddenTransform =
    from === "below"
      ? "translate-y-3"
      : from === "above"
      ? "-translate-y-3"
      : from === "left"
      ? "-translate-x-3"
      : "translate-x-3";

  const Tag = as as React.ElementType;
  return (
    <Tag
      ref={ref as unknown as React.RefObject<HTMLElement>}
      style={{
        transitionDelay: `${delay}ms`,
        transitionDuration: "520ms",
        transitionTimingFunction: "var(--ease-out-soft, cubic-bezier(0.22, 1, 0.36, 1))",
      }}
      className={cn(
        "transition-all will-change-transform",
        shown ? "translate-x-0 translate-y-0 opacity-100" : `${hiddenTransform} opacity-0`,
        className,
      )}
    >
      {children}
    </Tag>
  );
}

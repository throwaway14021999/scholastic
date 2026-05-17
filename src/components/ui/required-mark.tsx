import { cn } from "@/lib/utils";

/**
 * Mark required form fields visually + announce via screen reader.
 * Sit it inside the <Label> for the field, alongside the label text.
 *
 * <Label htmlFor="title">Title <RequiredMark /></Label>
 */
export function RequiredMark({ className }: { className?: string }) {
  return (
    <>
      <span aria-hidden className={cn("ml-0.5 text-rose-deep", className)}>
        *
      </span>
      <span className="sr-only"> (required)</span>
    </>
  );
}

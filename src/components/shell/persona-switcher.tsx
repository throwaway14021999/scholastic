import { useNavigate } from "react-router-dom";
import { ChevronsUpDown, Check } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { PERSONA_LABELS, usePersona, type Persona } from "@/providers";
import { cn } from "@/lib/utils";

const PERSONA_BLURBS: Record<Persona, string> = {
  admin: "School-wide visibility",
  teacher: "Take attendance, grade, teach",
  student: "What's today, what's due",
  parent: "Your kids at a glance",
  staff: "Library, transport, finance",
};

const PERSONA_ORDER: Persona[] = ["admin", "teacher", "student", "parent", "staff"];

export function PersonaSwitcher({ compact = false }: { compact?: boolean }) {
  const { persona, setPersona } = usePersona();
  const navigate = useNavigate();

  const handleChange = (next: Persona) => {
    setPersona(next);
    navigate(`/${next}`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size={compact ? "sm" : "default"}
          className={cn(
            "justify-between gap-2 font-medium",
            compact ? "h-8 px-3" : "h-9 min-w-[180px]",
          )}
        >
          <span className="flex items-center gap-2">
            <span
              aria-hidden
              className="h-1.5 w-1.5 rounded-full bg-teal"
            />
            {PERSONA_LABELS[persona]}
          </span>
          <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[260px]">
        <DropdownMenuLabel>View as</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {PERSONA_ORDER.map((p) => (
          <DropdownMenuItem
            key={p}
            onSelect={() => handleChange(p)}
            className="flex items-start gap-2 py-2"
          >
            <div className="mt-0.5 flex h-4 w-4 items-center justify-center">
              {p === persona ? <Check className="h-4 w-4 text-teal" /> : null}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium">{PERSONA_LABELS[p]}</span>
              <span className="text-xs text-muted-foreground">{PERSONA_BLURBS[p]}</span>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

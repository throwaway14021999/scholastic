import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";

export type Persona = "admin" | "teacher" | "student" | "parent" | "staff";

export const PERSONA_LABELS: Record<Persona, string> = {
  admin: "School Admin",
  teacher: "Teacher",
  student: "Student",
  parent: "Parent",
  staff: "Operations Staff",
};

type PersonaContextValue = {
  persona: Persona;
  setPersona: (persona: Persona) => void;
};

const PersonaContext = createContext<PersonaContextValue | null>(null);

const STORAGE_KEY = "scholastic.persona";

function PersonaProvider({ children }: { children: React.ReactNode }) {
  const [persona, setPersonaState] = useState<Persona>(() => {
    if (typeof window === "undefined") return "admin";
    const saved = window.localStorage.getItem(STORAGE_KEY) as Persona | null;
    if (saved && saved in PERSONA_LABELS) return saved;
    return "admin";
  });

  const setPersona = (next: Persona) => {
    setPersonaState(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, next);
    }
  };

  const value = useMemo(() => ({ persona, setPersona }), [persona]);
  return <PersonaContext.Provider value={value}>{children}</PersonaContext.Provider>;
}

export function usePersona() {
  const ctx = useContext(PersonaContext);
  if (!ctx) throw new Error("usePersona must be used inside <PersonaProvider>");
  return ctx;
}

type ThemeContextValue = {
  theme: "light" | "dark";
  toggle: () => void;
};
const ThemeContext = createContext<ThemeContextValue | null>(null);

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "light";
    const saved = window.localStorage.getItem("scholastic.theme");
    return saved === "dark" ? "dark" : "light";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem("scholastic.theme", theme);
  }, [theme]);

  const value = useMemo(
    () => ({ theme, toggle: () => setTheme((t) => (t === "dark" ? "light" : "dark")) }),
    [theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <PersonaProvider>
        <TooltipProvider delayDuration={150}>
          {children}
          <Toaster />
        </TooltipProvider>
      </PersonaProvider>
    </ThemeProvider>
  );
}

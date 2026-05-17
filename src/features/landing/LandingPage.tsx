import { Link, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  CalendarCheck2,
  ChevronRight,
  ClipboardList,
  GraduationCap,
  LifeBuoy,
  Megaphone,
  Receipt,
  ScrollText,
  Sparkles,
  UserSquare2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/ui/reveal";
import { PERSONA_LABELS, usePersona, type Persona } from "@/providers";
import { cn } from "@/lib/utils";

// ----- Content -----

type PersonaCopy = {
  headline: string;
  body: string;
  capabilities: [string, string, string];
};

const PERSONA_ORDER: Persona[] = ["admin", "teacher", "student", "parent", "staff"];

const PERSONA_COPY: Record<Persona, PersonaCopy> = {
  admin: {
    headline: "A school you can read like a front page.",
    body:
      "Open one screen and know your morning: who's out, what's covered, which families are waiting, how the term is trending. Sub-coverage in two taps. Family records, not student records. A monthly board pack that writes itself in prose, not pivot tables.",
    capabilities: ["Today's narrative", "Coverage console", "Family record"],
  },
  teacher: {
    headline: "Built for the corridor, not the conference room.",
    body:
      "Take attendance from a phone while walking to the next period. A real gradebook with weighted categories — Enter to advance, Tab to move columns. Parent messages that translate themselves. Sub-ready lesson handoffs in one toggle.",
    capabilities: ["Phone attendance", "Weighted gradebook", "Parent inbox"],
  },
  student: {
    headline: "What's today, what's due, then learn.",
    body:
      "A single calm home screen — not a notification firehose. Three buckets for what's due: today, this week, later. Grades returned with context, not just a number. A quieter dashboard during the 21 days before exams.",
    capabilities: ["Today screen", "What's due", "Calm exam mode"],
  },
  parent: {
    headline: "Told once, clearly. Done in under a minute.",
    body:
      "Every announcement opens with the actual ask — date, money, location. One screen for all your kids. Pay every fee in one flow, receipt in your inbox. A Friday digest instead of a weekday firehose.",
    capabilities: ["One screen, all kids", "Pay-all flow", "Friday digest"],
  },
  staff: {
    headline: "Library, transport, fees, front desk — calm.",
    body:
      "A counter POS that takes any payment mode and prints a receipt in ninety seconds. Live bus tracking that notifies only the affected route. A sick-room log that loops in the parent, the bus, and the homeroom in one action.",
    capabilities: ["Counter POS", "Live transport", "Sick-room log"],
  },
};

const PERSONA_ICON: Record<Persona, React.ComponentType<{ className?: string }>> = {
  admin: UserSquare2,
  teacher: ClipboardList,
  student: GraduationCap,
  parent: Megaphone,
  staff: LifeBuoy,
};

type Feature = {
  title: string;
  body: string;
  icon: React.ComponentType<{ className?: string }>;
};

const FEATURE_HERO: Feature = {
  title: "Attendance in 18 seconds.",
  body:
    "Exception-first flow. Tap all-present, then mark the few who aren't. Keyboard-first for the desk crowd, phone-first for the corridor.",
  icon: CalendarCheck2,
};

const FEATURES_FOUR: Feature[] = [
  {
    title: "A gradebook that holds up.",
    body:
      "Weighted categories, rubric library, keyboard-driven grading. Click any cell, Enter for the next student, Tab for the next column.",
    icon: ScrollText,
  },
  {
    title: "Parent comms that translate.",
    body:
      "Every message opens with the ask. Auto-translated to the parent's language. A Friday digest replaces the weekday firehose.",
    icon: Megaphone,
  },
  {
    title: "A counter POS for fees.",
    body:
      "One screen: pick a student, see what's due across siblings, take any payment mode, print or send a receipt.",
    icon: Receipt,
  },
  {
    title: "A coverage console for substitutes.",
    body:
      "\"Mr. Joshi's out\" — the system ranks free, qualified, non-overloaded teachers. Two clicks, assigned and notified.",
    icon: Sparkles,
  },
];

type DayEntry = { time: string; persona: Persona; line: string };

const DAY: DayEntry[] = [
  { time: "06:50", persona: "teacher", line: "Ms. Aishwarya reads two parent notes over tea." },
  { time: "07:42", persona: "staff", line: "Bus 7 driver out — relief assigned in four minutes." },
  { time: "08:42", persona: "teacher", line: "Attendance for 9-A taken in 22 seconds from the corridor." },
  { time: "10:00", persona: "admin", line: "Dr. Mehta opens the coverage console — Mr. Joshi out today." },
  { time: "14:15", persona: "parent", line: "Two parents acknowledge the field-trip slip on their phones." },
  { time: "17:00", persona: "student", line: "Aanya finishes ten minutes of mixed-practice from the week." },
];

// ----- Component -----

export default function LandingPage() {
  const navigate = useNavigate();
  const { setPersona } = usePersona();

  const enter = (p: Persona) => {
    setPersona(p);
    navigate(`/${p}`);
  };

  return (
    <div className="relative min-h-dvh overflow-hidden bg-cream paper-grain">
      <DecorativeBackdrop />
      <SkipLink />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-6 sm:py-6 md:px-8">
        <div className="flex items-center gap-2">
          <BrandMark />
          <span className="font-display text-lg tracking-tight">Scholastic</span>
        </div>
        <nav
          aria-label="Marketing"
          className="hidden items-center gap-6 text-sm text-muted-foreground md:flex"
        >
          <a href="#personas" className="hover:text-foreground">For your role</a>
          <a href="#features" className="hover:text-foreground">Features</a>
          <button
            onClick={() => enter("admin")}
            className="hover:text-foreground"
          >
            Sign in
          </button>
        </nav>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => enter("admin")}
          className="md:hidden"
        >
          Sign in <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </header>

      {/* Hero */}
      <section
        id="main"
        tabIndex={-1}
        className="relative z-10 mx-auto max-w-6xl px-5 pt-6 focus:outline-none sm:px-6 sm:pt-10 md:px-8 md:pt-16"
      >
        <Reveal>
          <p className="ornament text-xs sm:text-sm">est. 1962 · Linden Heights Academy</p>
        </Reveal>
        <Reveal delay={60}>
          <h1 className="mt-3 max-w-[18ch] font-display text-[34px] leading-[1.05] tracking-tight sm:max-w-[20ch] sm:text-[54px] sm:leading-[1.03] md:text-[72px] md:leading-[1.02]">
            The school you{" "}
            <span className="italic text-teal-deep">actually</span> run,
            <br className="hidden sm:inline" />
            {" "}in one quiet interface.
          </h1>
        </Reveal>
        <Reveal delay={120}>
          <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:mt-6 sm:text-base md:text-lg">
            Scholastic is one calm interface for everyone in the school — from the admin's morning
            brief to the parent's two-minute evening check-in.{" "}
            <span className="text-foreground">Less software, more school.</span>
          </p>
        </Reveal>
        <Reveal delay={180}>
          <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <Button
              size="lg"
              variant="teal"
              onClick={() => enter("admin")}
              className="w-full sm:w-auto"
            >
              Take the admin tour
              <ArrowUpRight className="h-4 w-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => enter("teacher")}
              className="w-full sm:w-auto"
            >
              Step into a teacher's day
            </Button>
          </div>
        </Reveal>
      </section>

      {/* What this is — editorial disclosure */}
      <section
        aria-label="About this product"
        className="relative z-10 mx-auto mt-14 max-w-3xl px-5 sm:mt-16 sm:px-6 md:mt-20 md:px-8"
      >
        <Reveal>
          <p className="text-center text-[13px] italic leading-relaxed text-muted-foreground sm:text-[14px]">
            Scholastic is a demonstration product — a working answer to the question{" "}
            <em className="not-italic">
              "what would school software feel like if it were designed with the care of a published
              magazine?"
            </em>{" "}
            Every screen behind these doors is real interactive software, built around five people:
            an admin, a teacher, a student, a parent, and the operations staff who keep the building
            running. <span className="text-foreground">Step into any of them.</span>
          </p>
        </Reveal>
      </section>

      {/* Personas (editorial cards) */}
      <section
        id="personas"
        className="relative z-10 mx-auto mt-20 max-w-6xl px-5 sm:mt-24 sm:px-6 md:mt-28 md:px-8"
      >
        <Reveal>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="ornament text-xs sm:text-sm">01 — One product, five views</p>
              <h2 className="mt-1 font-display text-3xl tracking-tight md:text-4xl">
                For your role
              </h2>
            </div>
            <p className="hidden max-w-xs text-sm text-muted-foreground md:block">
              The same source of truth, surfaced as the five mornings a school actually has. Pick
              the one you live.
            </p>
          </div>
        </Reveal>

        {/* 2-3 magazine grid: first row 3 cards, second row 2 cards centered */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {PERSONA_ORDER.map((p, i) => (
            <Reveal
              key={p}
              delay={i * 60}
              className={cn(
                "lg:col-span-2",
                // Fourth card (parent) starts a new row centered with staff
                i === 3 && "lg:col-start-2",
              )}
            >
              <PersonaCard persona={p} onEnter={() => enter(p)} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="relative z-10 mx-auto mt-20 max-w-6xl px-5 sm:mt-24 sm:px-6 md:mt-28 md:px-8"
      >
        <Reveal>
          <p className="ornament text-xs sm:text-sm">02 — The five things it does well</p>
          <h2 className="mt-1 font-display text-3xl tracking-tight md:text-4xl">What it does</h2>
        </Reveal>

        <Reveal delay={60}>
          <FeatureHeroCard feature={FEATURE_HERO} />
        </Reveal>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES_FOUR.map((f, i) => (
            <Reveal key={f.title} delay={120 + i * 50}>
              <FeatureCard feature={f} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* One Tuesday at Linden Heights */}
      <section className="relative z-10 mx-auto mt-20 max-w-3xl px-5 sm:mt-24 sm:px-6 md:mt-28 md:px-8">
        <Reveal>
          <p className="ornament text-xs sm:text-sm">03 — From open to close</p>
          <h2 className="mt-1 font-display text-3xl tracking-tight md:text-4xl">
            One Tuesday at Linden Heights
          </h2>
        </Reveal>

        <ol className="mt-8 space-y-3">
          {DAY.map((slot, i) => {
            const Icon = PERSONA_ICON[slot.persona];
            return (
              <Reveal key={slot.time} delay={i * 50}>
                <li className="grid grid-cols-[52px_24px_1fr] items-baseline gap-3 border-b border-dashed border-border/50 pb-3 last:border-b-0">
                  <span className="font-mono text-sm tabular-nums text-muted-foreground">
                    {slot.time}
                  </span>
                  <span
                    aria-hidden
                    className="grid h-5 w-5 self-center place-items-center text-muted-foreground/60"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <p className="text-[15px] leading-relaxed">{slot.line}</p>
                </li>
              </Reveal>
            );
          })}
        </ol>
      </section>

      {/* Manifesto — pull quote, no header */}
      <section className="relative z-10 mx-auto mt-20 max-w-2xl px-5 sm:mt-24 sm:px-6 md:mt-32 md:px-8">
        <Reveal>
          <blockquote className="font-display text-[22px] italic leading-snug tracking-tight text-foreground sm:text-[26px] md:text-[30px]">
            "School software should feel like a well-edited book —{" "}
            <span className="text-teal-deep">
              one thing at a time, said well, then out of the way.
            </span>{" "}
            We're building the school's quiet interface, not its loud one."
          </blockquote>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="relative z-10 mx-auto mt-20 flex max-w-6xl flex-col gap-4 border-t border-border/60 px-5 py-10 text-sm text-muted-foreground sm:mt-24 sm:px-6 md:mt-28 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex items-center gap-2">
          <BrandMark />
          <span className="font-display tracking-tight text-foreground">Scholastic</span>
          <span className="ml-2 ornament">a demonstration product</span>
        </div>
        <nav className="flex flex-wrap items-center gap-5" aria-label="Footer">
          <Link to="/admin" className="hover:text-foreground">Admin</Link>
          <Link to="/teacher" className="hover:text-foreground">Teacher</Link>
          <Link to="/student" className="hover:text-foreground">Student</Link>
          <Link to="/parent" className="hover:text-foreground">Parent</Link>
          <Link to="/staff" className="hover:text-foreground">Staff</Link>
        </nav>
      </footer>
    </div>
  );
}

// ----- Sub-components -----

function PersonaCard({ persona, onEnter }: { persona: Persona; onEnter: () => void }) {
  const copy = PERSONA_COPY[persona];
  const Icon = PERSONA_ICON[persona];
  return (
    <article className="group flex h-full flex-col gap-3 rounded-xl border border-border/70 bg-card p-5 shadow-card transition-all duration-200 ease-spring hover:-translate-y-px hover:shadow-[0_18px_44px_-18px_hsl(var(--ink)/0.18)] sm:p-6">
      <div className="flex items-start justify-between">
        <span
          aria-hidden
          className="grid h-9 w-9 place-items-center rounded-md bg-teal/10 text-teal-deep"
        >
          <Icon className="h-4 w-4" />
        </span>
        <p className="ornament text-[11px]">
          For the {PERSONA_LABELS[persona].toLowerCase()}
        </p>
      </div>
      <h3 className="font-display text-[20px] leading-tight tracking-tight md:text-[22px]">
        {copy.headline}
      </h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{copy.body}</p>
      <div className="flex flex-wrap gap-1.5">
        {copy.capabilities.map((c) => (
          <Badge key={c} variant="muted" className="text-[10px]">
            {c}
          </Badge>
        ))}
      </div>
      <div className="mt-auto pt-1">
        <Button
          variant="outline"
          size="sm"
          onClick={onEnter}
          className="group/btn w-full justify-between sm:w-auto"
        >
          Enter as {PERSONA_LABELS[persona].split(" ")[0]}
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 ease-spring group-hover/btn:translate-x-0.5" />
        </Button>
      </div>
    </article>
  );
}

function FeatureHeroCard({ feature }: { feature: Feature }) {
  const Icon = feature.icon;
  return (
    <div className="mt-6 flex flex-col gap-4 rounded-xl border border-teal/30 bg-teal/5 p-6 shadow-card transition-all duration-200 ease-spring hover:-translate-y-px hover:shadow-[0_18px_44px_-18px_hsl(var(--ink)/0.16)] sm:flex-row sm:items-start sm:gap-6 sm:p-8">
      <span
        aria-hidden
        className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-teal-deep text-cream"
      >
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <h3 className="font-display text-2xl leading-tight tracking-tight sm:text-3xl">
          {feature.title}
        </h3>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
          {feature.body}
        </p>
      </div>
    </div>
  );
}

function FeatureCard({ feature }: { feature: Feature }) {
  const Icon = feature.icon;
  return (
    <div className="flex h-full flex-col gap-3 rounded-xl border border-border/70 bg-card p-5 shadow-card transition-all duration-200 ease-spring hover:-translate-y-px hover:shadow-[0_14px_36px_-16px_hsl(var(--ink)/0.18)]">
      <span
        aria-hidden
        className="grid h-9 w-9 place-items-center rounded-md bg-muted text-foreground/80"
      >
        <Icon className="h-4 w-4" />
      </span>
      <h3 className="font-display text-lg leading-tight tracking-tight">{feature.title}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
    </div>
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

function DecorativeBackdrop() {
  return (
    <>
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-50" aria-hidden />
      <div
        className="pointer-events-none absolute right-[-160px] top-[-120px] h-[440px] w-[440px] rounded-full bg-teal/20 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute left-[-100px] bottom-[20%] h-[320px] w-[320px] rounded-full bg-amber/15 blur-3xl"
        aria-hidden
      />
    </>
  );
}

function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-50 focus-visible:rounded-md focus-visible:bg-card focus-visible:px-3 focus-visible:py-1.5 focus-visible:text-sm focus-visible:shadow-card"
    >
      Skip to content
    </a>
  );
}

import { useMemo, useState } from "react";
import { format, addDays } from "date-fns";
import { BookOpen, Calendar, ChevronLeft, Search, User } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { store, sectionById } from "@/mock/seed";
import { issueLoan } from "@/mock/library";
import { cn, initials } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onIssued?: () => void;
}

type Step = "book" | "borrower" | "confirm";

export function LibraryIssueDialog({ open, onOpenChange, onIssued }: Props) {
  const [step, setStep] = useState<Step>("book");
  const [bookId, setBookId] = useState<string | null>(null);
  const [borrowerId, setBorrowerId] = useState<string | null>(null);
  const [dueOn, setDueOn] = useState(format(addDays(new Date(), 21), "yyyy-MM-dd"));
  const [bookQuery, setBookQuery] = useState("");
  const [borrowerQuery, setBorrowerQuery] = useState("");
  const [issuing, setIssuing] = useState(false);

  const books = useMemo(() => {
    const q = bookQuery.trim().toLowerCase();
    return store.library.filter(
      (b) =>
        b.copiesAvailable > 0 &&
        (!q ||
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.isbn.includes(q)),
    );
  }, [bookQuery]);

  const borrowers = useMemo(() => {
    const q = borrowerQuery.trim().toLowerCase();
    return store.students
      .filter((s) => !q || s.name.toLowerCase().includes(q) || String(s.rollNumber).includes(q))
      .slice(0, 30);
  }, [borrowerQuery]);

  const book = bookId ? store.library.find((b) => b.id === bookId) : null;
  const borrower = borrowerId ? store.students.find((s) => s.id === borrowerId) : null;

  const reset = () => {
    setStep("book");
    setBookId(null);
    setBorrowerId(null);
    setBookQuery("");
    setBorrowerQuery("");
    setDueOn(format(addDays(new Date(), 21), "yyyy-MM-dd"));
  };

  const onConfirm = async () => {
    if (!book || !borrower) return;
    setIssuing(true);
    try {
      await issueLoan(book.id, borrower.id, dueOn);
      toast({
        title: "Issued",
        description: `${book.title} → ${borrower.name}, due ${format(new Date(dueOn), "MMM d")}`,
      });
      onIssued?.();
      onOpenChange(false);
      reset();
    } catch {
      toast({ title: "Couldn't issue", variant: "destructive" });
    } finally {
      setIssuing(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) reset();
      }}
    >
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" /> Issue a book
          </DialogTitle>
          <DialogDescription>
            Three taps: pick the book, pick the borrower, confirm.
          </DialogDescription>
        </DialogHeader>

        <StepBar step={step} />

        {step === "book" ? (
          <div className="space-y-3">
            <Label htmlFor="book-query" className="sr-only">
              Search book
            </Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="book-query"
                className="pl-9"
                placeholder="Search title, author, ISBN — or tap to scan"
                value={bookQuery}
                onChange={(e) => setBookQuery(e.target.value)}
                autoFocus
              />
            </div>
            <ScrollArea className="h-[280px]">
              <ul className="divide-y divide-border/60">
                {books.map((b) => (
                  <li key={b.id}>
                    <button
                      onClick={() => {
                        setBookId(b.id);
                        setStep("borrower");
                      }}
                      className="flex w-full items-start gap-3 p-3 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div
                        aria-hidden
                        className="mt-0.5 grid h-9 w-9 place-items-center rounded-md bg-muted text-foreground/80"
                      >
                        <BookOpen className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{b.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {b.author} · {b.category} · ISBN {b.isbn}
                        </p>
                      </div>
                      <Badge variant={b.copiesAvailable < 2 ? "amber" : "muted"}>
                        {b.copiesAvailable}/{b.copiesTotal}
                      </Badge>
                    </button>
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </div>
        ) : null}

        {step === "borrower" && book ? (
          <div className="space-y-3">
            <SelectedBook book={book} onChange={() => setStep("book")} />
            <Separator />
            <Label htmlFor="borrower-query" className="sr-only">
              Search borrower
            </Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="borrower-query"
                className="pl-9"
                placeholder="Search student by name or roll number"
                value={borrowerQuery}
                onChange={(e) => setBorrowerQuery(e.target.value)}
                autoFocus
              />
            </div>
            <ScrollArea className="h-[240px]">
              <ul className="divide-y divide-border/60">
                {borrowers.map((s) => (
                  <li key={s.id}>
                    <button
                      onClick={() => {
                        setBorrowerId(s.id);
                        setStep("confirm");
                      }}
                      className="flex w-full items-center gap-3 p-3 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Avatar className="h-8 w-8">
                        <AvatarFallback
                          className="text-[10px]"
                          style={{ backgroundColor: s.avatarColor }}
                        >
                          {initials(s.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{s.name}</p>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          {sectionById(s.sectionId)?.name} · roll {s.rollNumber}
                        </p>
                      </div>
                      <User className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </div>
        ) : null}

        {step === "confirm" && book && borrower ? (
          <div className="space-y-4">
            <SelectedBook book={book} onChange={() => setStep("book")} />
            <SelectedBorrower borrower={borrower} onChange={() => setStep("borrower")} />
            <Separator />
            <div className="space-y-1.5">
              <Label htmlFor="due-on">Due back</Label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="due-on"
                  type="date"
                  className="pl-9"
                  value={dueOn}
                  onChange={(e) => setDueOn(e.target.value)}
                />
              </div>
              <p className="text-[11px] text-muted-foreground">
                Standard loan period is 21 days. Renewable twice from the parent portal.
              </p>
            </div>
          </div>
        ) : null}

        <DialogFooter className="gap-2">
          {step !== "book" ? (
            <Button
              variant="ghost"
              onClick={() => setStep(step === "borrower" ? "book" : "borrower")}
            >
              <ChevronLeft className="h-4 w-4" /> Back
            </Button>
          ) : null}
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          {step === "confirm" ? (
            <Button variant="teal" onClick={onConfirm} disabled={issuing}>
              {issuing ? "Issuing…" : "Issue book"}
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function StepBar({ step }: { step: Step }) {
  const steps: Step[] = ["book", "borrower", "confirm"];
  const labels: Record<Step, string> = {
    book: "Book",
    borrower: "Borrower",
    confirm: "Confirm",
  };
  const i = steps.indexOf(step);
  return (
    <ol className="flex items-center gap-2 text-xs">
      {steps.map((s, idx) => (
        <li key={s} className="flex items-center gap-2">
          <span
            className={cn(
              "grid h-5 w-5 place-items-center rounded-full text-[10px] font-medium",
              idx <= i ? "bg-teal-deep text-white" : "bg-muted text-muted-foreground",
            )}
          >
            {idx + 1}
          </span>
          <span className={cn("uppercase tracking-wider", idx <= i ? "text-foreground" : "text-muted-foreground")}>
            {labels[s]}
          </span>
          {idx < steps.length - 1 ? <span className="text-muted-foreground/60">→</span> : null}
        </li>
      ))}
    </ol>
  );
}

function SelectedBook({ book, onChange }: { book: typeof store.library[number]; onChange: () => void }) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-border/70 bg-muted/40 p-3">
      <BookOpen className="h-4 w-4 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{book.title}</p>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{book.author}</p>
      </div>
      <Button variant="ghost" size="sm" onClick={onChange}>
        Change
      </Button>
    </div>
  );
}

function SelectedBorrower({
  borrower,
  onChange,
}: {
  borrower: typeof store.students[number];
  onChange: () => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-border/70 bg-muted/40 p-3">
      <Avatar className="h-7 w-7">
        <AvatarFallback className="text-[10px]" style={{ backgroundColor: borrower.avatarColor }}>
          {initials(borrower.name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{borrower.name}</p>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
          {sectionById(borrower.sectionId)?.name} · roll {borrower.rollNumber}
        </p>
      </div>
      <Button variant="ghost" size="sm" onClick={onChange}>
        Change
      </Button>
    </div>
  );
}

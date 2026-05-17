import { useState } from "react";
import { CalendarRange, Plus, ShieldCheck } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { RequiredMark } from "@/components/ui/required-mark";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createInquiry } from "@/mock/admissions";
import type { GradeLevel } from "@/mock/types";
import { toast } from "@/components/ui/toaster";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onCreated?: () => void;
}

const GRADES: GradeLevel[] = [
  "K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12",
];

export function NewInquirySheet({ open, onOpenChange, onCreated }: Props) {
  const [childName, setChildName] = useState("");
  const [childGender, setChildGender] = useState<"f" | "m" | "x">("f");
  const [childDob, setChildDob] = useState("");
  const [grade, setGrade] = useState<GradeLevel>("1");
  const [guardianName, setGuardianName] = useState("");
  const [guardianRelation, setGuardianRelation] = useState<"mother" | "father" | "guardian">(
    "mother",
  );
  const [guardianEmail, setGuardianEmail] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [source, setSource] = useState<"walk-in" | "web" | "referral" | "campaign" | "siblings">(
    "walk-in",
  );
  const [rte, setRte] = useState(false);
  const [sibling, setSibling] = useState(false);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const valid =
    childName.trim().length >= 2 &&
    guardianName.trim().length >= 2 &&
    childDob.length === 10 &&
    /@/.test(guardianEmail) &&
    guardianPhone.replace(/\D/g, "").length >= 7;

  const close = () => {
    onOpenChange(false);
    setChildName("");
    setChildDob("");
    setGuardianName("");
    setGuardianEmail("");
    setGuardianPhone("");
    setRte(false);
    setSibling(false);
    setNotes("");
    setSource("walk-in");
  };

  const onSave = async () => {
    if (!valid) return;
    setSaving(true);
    try {
      const created = await createInquiry({
        childName: childName.trim(),
        childGender,
        childDob,
        appliedForGrade: grade,
        guardianName: guardianName.trim(),
        guardianRelation,
        guardianEmail: guardianEmail.trim(),
        guardianPhone: guardianPhone.trim(),
        source,
        rteQuotaApplicant: rte,
        siblingInSchool: sibling,
        notes: notes.trim() || undefined,
      });
      toast({
        title: "Inquiry recorded",
        description: `${created.childName} added to ${created.appliedForGrade} pipeline.`,
      });
      onCreated?.();
      close();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Plus className="h-4 w-4" /> New inquiry
          </SheetTitle>
          <SheetDescription>
            Capture a walk-in, phone call, or web inquiry. Becomes the first stage of the
            admissions funnel. An audit entry is created.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-4 space-y-5">
          {/* Child block */}
          <section className="space-y-3">
            <p className="ornament text-[11px]">Child (applicant)</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="child-name">
                  Full name <RequiredMark />
                </Label>
                <Input
                  id="child-name"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="e.g. Aanya Sharma"
                  required
                  aria-required="true"
                  autoFocus
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="child-dob">
                  Date of birth <RequiredMark />
                </Label>
                <Input
                  id="child-dob"
                  type="date"
                  value={childDob}
                  onChange={(e) => setChildDob(e.target.value)}
                  required
                  aria-required="true"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Gender</Label>
                <Select value={childGender} onValueChange={(v) => setChildGender(v as typeof childGender)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="f">Female</SelectItem>
                    <SelectItem value="m">Male</SelectItem>
                    <SelectItem value="x">Other / prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>
                  Applying for grade <RequiredMark />
                </Label>
                <Select value={grade} onValueChange={(v) => setGrade(v as GradeLevel)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GRADES.map((g) => (
                      <SelectItem key={g} value={g}>
                        Grade {g}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </section>

          <Separator />

          {/* Guardian block */}
          <section className="space-y-3">
            <p className="ornament text-[11px]">Guardian (primary contact)</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="g-name">
                  Full name <RequiredMark />
                </Label>
                <Input
                  id="g-name"
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  autoComplete="name"
                  required
                  aria-required="true"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Relation</Label>
                <Select
                  value={guardianRelation}
                  onValueChange={(v) => setGuardianRelation(v as typeof guardianRelation)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mother">Mother</SelectItem>
                    <SelectItem value="father">Father</SelectItem>
                    <SelectItem value="guardian">Guardian / other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="g-phone">
                  Phone <RequiredMark />
                </Label>
                <Input
                  id="g-phone"
                  type="tel"
                  inputMode="tel"
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  autoComplete="tel"
                  required
                  aria-required="true"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="g-email">
                  Email <RequiredMark />
                </Label>
                <Input
                  id="g-email"
                  type="email"
                  inputMode="email"
                  value={guardianEmail}
                  onChange={(e) => setGuardianEmail(e.target.value)}
                  placeholder="priya.sharma@example.com"
                  autoComplete="email"
                  required
                  aria-required="true"
                />
              </div>
            </div>
          </section>

          <Separator />

          {/* Source + flags */}
          <section className="space-y-3">
            <p className="ornament text-[11px]">Source & context</p>
            <div className="space-y-1.5">
              <Label>How did they find us?</Label>
              <Select value={source} onValueChange={(v) => setSource(v as typeof source)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="walk-in">Walk-in</SelectItem>
                  <SelectItem value="web">Website / form</SelectItem>
                  <SelectItem value="referral">Referral</SelectItem>
                  <SelectItem value="campaign">Campaign / open-house</SelectItem>
                  <SelectItem value="siblings">Sibling in school</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <label className="flex items-center gap-2 rounded-md border border-border/70 bg-card p-3 text-sm">
              <Checkbox checked={rte} onCheckedChange={(c) => setRte(!!c)} />
              <span className="flex-1">
                <span className="font-medium">RTE 25% quota applicant</span>
                <span className="block text-[11px] text-muted-foreground">
                  Counts against the statutory Right-to-Education quota for free/subsidised seats.
                </span>
              </span>
              <CalendarRange className="h-4 w-4 text-muted-foreground" />
            </label>
            <label className="flex items-center gap-2 rounded-md border border-border/70 bg-card p-3 text-sm">
              <Checkbox checked={sibling} onCheckedChange={(c) => setSibling(!!c)} />
              <span className="flex-1">
                <span className="font-medium">Sibling already in school</span>
                <span className="block text-[11px] text-muted-foreground">
                  Will be cross-referenced against the family record on save.
                </span>
              </span>
            </label>

            <div className="space-y-1.5">
              <Label htmlFor="i-notes">Notes (optional)</Label>
              <textarea
                id="i-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="What did they ask about? Concerns? Specific needs?"
                className="min-h-[70px] w-full rounded-md border border-input bg-background p-2 text-sm shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
              />
            </div>
          </section>

          <div className="rounded-md bg-muted/40 p-3 text-[11px] text-muted-foreground">
            <ShieldCheck className="mr-1 inline h-3 w-3" />
            An audit entry is created with the office user, timestamp, and source. The applicant
            enters the inquiry stage immediately; advance them as you meet them.
          </div>
        </div>

        <SheetFooter className="mt-6">
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button variant="teal" onClick={onSave} disabled={!valid || saving}>
            {saving ? "Saving…" : "Record inquiry"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

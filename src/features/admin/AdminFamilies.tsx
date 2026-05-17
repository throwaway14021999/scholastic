import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { store, sectionById } from "@/mock/seed";
import { formatCurrency, initials } from "@/lib/utils";

type Family = {
  id: string;
  primaryName: string;
  language: string;
  kids: typeof store.students;
  feeStatus: "paid" | "due" | "overdue" | "waived";
  totalDue: number;
};

function buildFamilies(): Family[] {
  // Group guardians by their lastname — a simple proxy for households
  const groups = new Map<string, typeof store.guardians>();
  for (const g of store.guardians.slice(0, 24)) {
    const key = g.name.split(" ").slice(-1)[0]!;
    const list = groups.get(key) ?? [];
    list.push(g);
    groups.set(key, list);
  }
  return Array.from(groups.entries()).map(([key, guardians], i) => {
    const kids = store.students.filter((s) =>
      guardians.some((g) => g.studentIds.includes(s.id)),
    );
    const fees = store.fees.filter((f) => kids.some((k) => k.id === f.studentId));
    const totalDue = fees
      .filter((f) => f.status !== "paid" && f.status !== "waived")
      .reduce((s, f) => s + f.totalAmount, 0);
    const feeStatus = totalDue > 0
      ? fees.some((f) => f.status === "overdue")
        ? "overdue"
        : "due"
      : "paid";
    return {
      id: `fam_${i}`,
      primaryName: `${key} family`,
      language: guardians[0]?.preferredLanguage ?? "English",
      kids,
      feeStatus,
      totalDue,
    };
  });
}

export default function AdminFamilies() {
  const [q, setQ] = useState("");
  const families = useMemo(buildFamilies, []);
  const filtered = useMemo(() => {
    if (!q) return families;
    return families.filter((f) => f.primaryName.toLowerCase().includes(q.toLowerCase()));
  }, [q, families]);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Households"
        title="The family record"
        description="One row per family. Sibling rollup for fees, comms, and discipline."
      />

      <Card>
        <CardContent className="space-y-3 p-4">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search by family name" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search families" />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {filtered.map((f) => (
              <Card key={f.id}>
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-display text-base tracking-tight">{f.primaryName}</p>
                      <p className="text-xs text-muted-foreground">{f.language}</p>
                    </div>
                    <Badge variant={f.feeStatus === "paid" ? "sage" : f.feeStatus === "overdue" ? "rose" : "amber"}>
                      {f.feeStatus}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    {f.kids.slice(0, 3).map((k) => (
                      <div key={k.id} className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-[9px]" style={{ backgroundColor: k.avatarColor }}>
                            {initials(k.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm">{k.name}</span>
                        <span className="ml-auto text-[10px] uppercase tracking-wider text-muted-foreground">
                          {sectionById(k.sectionId)?.name}
                        </span>
                      </div>
                    ))}
                  </div>
                  {f.totalDue > 0 ? (
                    <p className="text-xs text-muted-foreground">
                      Outstanding: <span className="font-mono tabular-nums text-foreground">{formatCurrency(f.totalDue)}</span>
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

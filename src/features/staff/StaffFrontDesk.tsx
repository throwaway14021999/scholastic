import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserPlus, ScanLine } from "lucide-react";

const VISITORS = [
  { id: "v1", name: "Ms. Rao", purpose: "Parent — paying fees", host: "Finance counter", in: "09:12", status: "with host" },
  { id: "v2", name: "Mr. Sharma", purpose: "Lab equipment delivery", host: "Science HOD", in: "09:34", status: "awaiting host" },
  { id: "v3", name: "Ms. Diaz", purpose: "Early pickup — Liam · 6-A", host: "Class teacher 6-A", in: "09:41", status: "in progress" },
  { id: "v4", name: "Mr. Patel", purpose: "Vendor — stationery", host: "Operations", in: "10:02", status: "departed" },
];

export default function StaffFrontDesk() {
  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Front desk"
        title="Visitor check-in"
        description="Self-serve kiosk + counter overrides. ID-verified early pickups."
        actions={
          <>
            <Button variant="outline" size="sm">
              <ScanLine className="h-4 w-4" /> Scan ID
            </Button>
            <Button variant="teal" size="sm">
              <UserPlus className="h-4 w-4" /> Manual check-in
            </Button>
          </>
        }
      />

      <Card>
        <CardContent className="space-y-3 p-4">
          <Input placeholder="Filter by name, purpose, host" aria-label="Filter" />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Visitor</TableHead>
                <TableHead>Purpose</TableHead>
                <TableHead>Host</TableHead>
                <TableHead>In</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {VISITORS.map((v) => (
                <TableRow key={v.id}>
                  <TableCell className="font-medium">{v.name}</TableCell>
                  <TableCell>{v.purpose}</TableCell>
                  <TableCell>{v.host}</TableCell>
                  <TableCell className="font-mono tabular-nums">{v.in}</TableCell>
                  <TableCell className="text-right">
                    <Badge
                      variant={
                        v.status === "departed"
                          ? "muted"
                          : v.status === "awaiting host"
                          ? "amber"
                          : v.status === "with host"
                          ? "teal"
                          : "sage"
                      }
                    >
                      {v.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

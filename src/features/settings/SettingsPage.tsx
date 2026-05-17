import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "@/providers";

export default function SettingsPage() {
  const { theme, toggle } = useTheme();
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeading
        eyebrow="Preferences"
        title="Settings"
        description="Tune Scholastic to how you read, type, and pay attention."
      />

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>
            Choose between paper-warm and ink-night surfaces.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Row label="Dark mode" hint="Quieter at night and during late grading sessions.">
            <Switch
              checked={theme === "dark"}
              onCheckedChange={toggle}
              aria-label="Toggle dark mode"
            />
          </Row>
          <Separator />
          <Row label="Reduce motion" hint="Honors your system preference automatically.">
            <span className="text-xs text-muted-foreground">From OS</span>
          </Row>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>
            We default to calm: digest emails on Fridays, urgent items only otherwise.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Row label="Friday weekly digest">
            <Switch defaultChecked aria-label="Weekly digest" />
          </Row>
          <Separator />
          <Row label="Push for urgent items only">
            <Switch defaultChecked aria-label="Urgent push only" />
          </Row>
          <Separator />
          <Row label="Translate parent messages to my language">
            <Switch defaultChecked aria-label="Translate messages" />
          </Row>
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <Label className="text-sm">{label}</Label>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      {children}
    </div>
  );
}

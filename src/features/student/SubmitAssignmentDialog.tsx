import { useState } from "react";
import { format, isAfter } from "date-fns";
import {
  AlertTriangle,
  Camera,
  Check,
  FileText,
  Mic,
  Paperclip,
  Type,
  Upload,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { recordSubmission } from "@/mock/submissions";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";
import type { Assignment } from "@/mock/types";

interface Props {
  assignment: Assignment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmitted?: () => void;
}

type Mode = "file" | "photo" | "voice" | "text";

export function SubmitAssignmentDialog({ assignment, open, onOpenChange, onSubmitted }: Props) {
  const user = useCurrentUser();
  const [mode, setMode] = useState<Mode>("file");
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const isLate =
    !!assignment && isAfter(new Date(), new Date(assignment.dueAt));

  const onFilesPicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const canSubmit =
    !submitting &&
    ((mode === "file" || mode === "photo") && files.length > 0) ||
    (mode === "text" && text.trim().length >= 20) ||
    mode === "voice";

  const onSubmit = async () => {
    if (!assignment) return;
    setSubmitting(true);
    const attachments =
      mode === "text"
        ? [{ name: "response.txt", sizeKb: Math.max(1, Math.round(text.length / 1024)) }]
        : mode === "voice"
        ? [{ name: "voice-note.m4a", sizeKb: 220 }]
        : files.map((f) => ({ name: f.name, sizeKb: Math.max(1, Math.round(f.size / 1024)) }));
    await recordSubmission(assignment.id, user.id, attachments);
    setSubmitting(false);
    setDone(true);
    onSubmitted?.();
    toast({
      title: isLate ? "Submitted (late)" : "Submitted",
      description: assignment.title,
    });
  };

  const close = () => {
    onOpenChange(false);
    setMode("file");
    setText("");
    setFiles([]);
    setDone(false);
  };

  if (!assignment) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => (!o ? close() : onOpenChange(o))}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-4 w-4" /> Submit
          </DialogTitle>
          <DialogDescription>{assignment.title}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>Due {format(new Date(assignment.dueAt), "EEE MMM d, HH:mm")}</span>
            <span>·</span>
            <span>{assignment.points} pts</span>
            {isLate ? (
              <Badge variant="amber">
                <AlertTriangle className="h-3 w-3" /> late submission — rubric penalty applies
              </Badge>
            ) : null}
          </div>

          {done ? (
            <div className="rounded-md border border-sage/40 bg-sage/10 p-5 text-sage-deep">
              <p className="font-display text-lg tracking-tight">
                <Check className="mr-1 inline h-4 w-4" /> Submitted at{" "}
                {format(new Date(), "HH:mm")}
              </p>
              <p className="mt-1 text-sm">
                Your teacher will be notified. You can re-open and add to your submission until
                grading begins.
              </p>
            </div>
          ) : (
            <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="file">
                  <Paperclip className="h-3.5 w-3.5" /> File
                </TabsTrigger>
                <TabsTrigger value="photo">
                  <Camera className="h-3.5 w-3.5" /> Photo
                </TabsTrigger>
                <TabsTrigger value="text">
                  <Type className="h-3.5 w-3.5" /> Text
                </TabsTrigger>
                <TabsTrigger value="voice">
                  <Mic className="h-3.5 w-3.5" /> Voice
                </TabsTrigger>
              </TabsList>

              <TabsContent value="file" className="space-y-2 pt-3">
                <Label htmlFor="files">Pick files</Label>
                <input
                  id="files"
                  type="file"
                  multiple
                  onChange={onFilesPicked}
                  className="block w-full rounded-md border border-input bg-card p-3 text-sm file:mr-3 file:rounded file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-cream file:hover:bg-foreground"
                />
                {files.length ? <FileList files={files} /> : null}
              </TabsContent>

              <TabsContent value="photo" className="space-y-2 pt-3">
                <Label htmlFor="photo">Take or upload a photo of your work</Label>
                <input
                  id="photo"
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={onFilesPicked}
                  className="block w-full rounded-md border border-input bg-card p-3 text-sm file:mr-3 file:rounded file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-cream file:hover:bg-foreground"
                />
                {files.length ? <FileList files={files} /> : null}
              </TabsContent>

              <TabsContent value="text" className="space-y-2 pt-3">
                <Label htmlFor="text-response">Type your response</Label>
                <textarea
                  id="text-response"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Write your answer here. 20 character minimum."
                  className="min-h-[160px] w-full rounded-md border border-input bg-background p-3 text-sm shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
                />
                <p className="text-[11px] text-muted-foreground tabular-nums">
                  {text.length} characters · {Math.round(text.split(/\s+/).filter(Boolean).length)} words
                </p>
              </TabsContent>

              <TabsContent value="voice" className="space-y-2 pt-3">
                <div className="flex flex-col items-center gap-3 rounded-md border border-dashed border-border/80 p-6 text-center">
                  <button
                    aria-label="Start recording"
                    className="grid h-16 w-16 place-items-center rounded-full bg-rose text-white shadow-card hover:bg-rose-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Mic className="h-7 w-7" />
                  </button>
                  <p className="text-sm font-medium">Tap to start recording</p>
                  <p className="text-xs text-muted-foreground">Max 5 minutes. Auto-transcribed.</p>
                </div>
              </TabsContent>
            </Tabs>
          )}

          {!done ? (
            <>
              <Separator />
              <div className="rounded-md bg-muted/40 p-3 text-xs text-muted-foreground">
                <p className="font-medium text-foreground">Honor pledge</p>
                <p className="mt-1">
                  By submitting, you confirm the work is your own (or appropriately cited). You can
                  re-open this submission until grading begins.
                </p>
              </div>
            </>
          ) : null}
        </div>

        {!done ? (
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={close}>
              Save draft
            </Button>
            <Button
              variant="teal"
              onClick={onSubmit}
              disabled={!canSubmit}
            >
              <Check className="h-4 w-4" /> {submitting ? "Submitting…" : "Submit"}
            </Button>
          </DialogFooter>
        ) : (
          <DialogFooter>
            <Button variant="teal" onClick={close}>
              Done
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

function FileList({ files }: { files: File[] }) {
  return (
    <ul className="space-y-1">
      {files.map((f, i) => (
        <li
          key={i}
          className={cn(
            "flex items-center gap-2 rounded-md border border-border/70 bg-card px-2 py-1.5 text-sm",
          )}
        >
          <FileText className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="flex-1 truncate">{f.name}</span>
          <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
            {Math.round(f.size / 1024)}KB
          </span>
        </li>
      ))}
    </ul>
  );
}

import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-cream paper-grain px-6">
      <div className="text-center">
        <p className="ornament text-sm">404 — page not found</p>
        <h1 className="mt-2 font-display text-5xl tracking-tight">Off the syllabus.</h1>
        <p className="mt-3 max-w-md text-sm text-muted-foreground">
          The page you were looking for either moved or was never assigned.
          Head back to your dashboard.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Button variant="teal" asChild>
            <Link to="/">Back to start</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/admin">Admin dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

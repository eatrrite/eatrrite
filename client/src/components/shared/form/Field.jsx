import { Label } from "@/components/ui/label";
import { cn } from "cn";

// A label above any input. TextField, TextAreaField and SelectField are built on it.
export function Field({ id, label, hint, className, children }) {
  return (
    <div className={cn("min-w-0 space-y-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <div className="text-xs text-muted-foreground">{hint}</div> : null}
    </div>
  );
}

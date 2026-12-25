import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "cn";

type FieldProps = {
  /** The id of the input inside, so pressing the label focuses it. */
  id?: string;
  label: string;
  /** A short line under the input. */
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
};

// A label above any input. TextField, TextAreaField and SelectField are built on it.
export function Field({ id, label, hint, className, children }: FieldProps) {
  return (
    <div className={cn("min-w-0 space-y-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <div className="text-xs text-muted-foreground">{hint}</div> : null}
    </div>
  );
}

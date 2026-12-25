import { Button } from "@/components/ui/button";

// A form's main button: off, with its own wording, while the form is being sent.
export function SubmitButton({ pending, pendingLabel, disabled, children, ...button }) {
  return (
    <Button type="submit" disabled={pending || disabled} {...button}>
      {pending ? pendingLabel : children}
    </Button>
  );
}

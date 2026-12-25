import { Field } from "@/components/shared/form/Field";
import { Input } from "@/components/ui/input";

// A labelled one-line input. Takes every normal input prop.
export function TextField({ id, label, hint, className, ...input }) {
  return (
    <Field id={id} label={label} hint={hint} className={className}>
      <Input id={id} {...input} />
    </Field>
  );
}

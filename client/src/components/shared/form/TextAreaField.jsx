import { Field } from "@/components/shared/form/Field";
import { Textarea } from "@/components/ui/textarea";

// A labelled text box for longer text. Takes every normal textarea prop.
export function TextAreaField({ id, label, className, ...textarea }) {
  return (
    <Field id={id} label={label} className={className}>
      <Textarea id={id} {...textarea} />
    </Field>
  );
}

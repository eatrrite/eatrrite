import type { ComponentProps } from "react";
import { Field } from "@/components/shared/form/Field";
import { Textarea } from "@/components/ui/textarea";

type TextAreaFieldProps = Omit<ComponentProps<typeof Textarea>, "className"> & {
  id: string;
  label: string;
  className?: string;
};

// A labelled text box for longer text. Takes every normal textarea prop.
export function TextAreaField({ id, label, className, ...textarea }: TextAreaFieldProps) {
  return (
    <Field id={id} label={label} className={className}>
      <Textarea id={id} {...textarea} />
    </Field>
  );
}

import type { ComponentProps, ReactNode } from "react";
import { Field } from "@/components/shared/form/Field";
import { Input } from "@/components/ui/input";

type TextFieldProps = Omit<ComponentProps<typeof Input>, "className"> & {
  id: string;
  label: string;
  hint?: ReactNode;
  className?: string;
};

// A labelled one-line input. Takes every normal input prop.
export function TextField({ id, label, hint, className, ...input }: TextFieldProps) {
  return (
    <Field id={id} label={label} hint={hint} className={className}>
      <Input id={id} {...input} />
    </Field>
  );
}

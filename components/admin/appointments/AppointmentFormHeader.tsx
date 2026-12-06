"use client";

import { FormStepper } from "@/components/admin/forms/FormStepper";
import { DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { APPOINTMENT_FORM_STEPS } from "@/features/admin/constants/appointments";

type AppointmentFormHeaderProps = {
  isEdit: boolean;
  step: number;
  /** Whether each step is complete, in step order. */
  stepDone: boolean[];
  canOpen: (index: number) => boolean;
  onOpen: (index: number) => void;
};

// The form's title and step tabs, then the current step's title and hint.
export function AppointmentFormHeader({ isEdit, step, stepDone, canOpen, onOpen }: AppointmentFormHeaderProps) {
  const current = APPOINTMENT_FORM_STEPS[step];

  return (
    <>
      <DialogHeader className="sticky top-0 z-10 -mx-4 -mt-4 gap-4 border-b bg-popover px-4 pt-4 pb-4">
        <div>
          <DialogTitle className="font-heading text-xl font-bold">
            {isEdit ? "Edit appointment" : "New appointment"}
          </DialogTitle>
          <p className="m-0 mt-1 hidden text-sm text-muted-foreground sm:block">
            Step {step + 1} of {APPOINTMENT_FORM_STEPS.length}
          </p>
        </div>
        <FormStepper
          steps={APPOINTMENT_FORM_STEPS.map((item, index) => ({ label: item.label, done: stepDone[index] }))}
          current={step}
          canOpen={canOpen}
          onOpen={onOpen}
        />
      </DialogHeader>

      <div>
        <h3 className="m-0 font-heading text-base font-bold text-foreground">{current.title}</h3>
        <p className="m-0 mt-0.5 text-sm text-muted-foreground">{current.hint}</p>
      </div>
    </>
  );
}

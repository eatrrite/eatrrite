"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";

type AppointmentFormFooterProps = {
  hint: string | null;
  isEdit: boolean;
  showBack: boolean;
  /** Creating, before the last step: Continue instead of the save button. */
  showContinue: boolean;
  canGoNext: boolean;
  canSave: boolean;
  saving: boolean;
  onBack: () => void;
  onNext: () => void;
  onCancel: () => void;
};

function saveLabel(saving: boolean, isEdit: boolean): string {
  if (saving) return "Saving…";
  if (isEdit) return "Save changes";
  return "Create appointment";
}

// Phones: hint on its own line, then Back on the left and actions on the right.
export function AppointmentFormFooter(props: AppointmentFormFooterProps) {
  const { hint, isEdit, showBack, showContinue, canGoNext, canSave, saving, onBack, onNext, onCancel } = props;

  return (
    <DialogFooter className="flex-row flex-wrap items-center justify-between gap-x-3 gap-y-2">
      {hint ? (
        <p aria-live="polite" className="order-1 m-0 basis-full text-xs text-muted-foreground sm:order-2 sm:basis-auto sm:flex-1">
          {hint}
        </p>
      ) : (
        <span className="hidden sm:order-2 sm:block sm:flex-1" />
      )}
      <div className="order-2 sm:order-1">
        {showBack ? (
          <Button type="button" variant="ghost" onClick={onBack}>
            <ChevronLeft className="size-4" />
            Back
          </Button>
        ) : null}
      </div>
      <div className="order-3 flex items-center gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        {/* Separate keys: one shared button would turn into "submit" mid-click and save early. */}
        {showContinue ? (
          <Button key="continue" type="button" disabled={!canGoNext} onClick={onNext}>
            Continue
            <ChevronRight className="size-4" />
          </Button>
        ) : (
          <Button key="save" type="submit" disabled={!canSave || saving}>
            {saveLabel(saving, isEdit)}
          </Button>
        )}
      </div>
    </DialogFooter>
  );
}

"use client";

import type { FormEvent, ReactNode } from "react";
import { SubmitButton } from "@/components/shared/form/SubmitButton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type FormDialogProps = {
  title: string;
  description?: string;
  /** The save button's label. */
  submitLabel: string;
  saving: boolean;
  /** Keeps the save button off while the form cannot be saved yet. */
  canSave?: boolean;
  onSubmit: () => void;
  onClose: () => void;
  className?: string;
  children: ReactNode;
};

// A form in a dialog with Cancel and Save. Show it by rendering it: it is open while it is on the
// page. It cannot be closed while saving, so typed work is never lost before the answer is in.
export function FormDialog({ title, description, submitLabel, saving, canSave = true, onSubmit, onClose, className = "sm:max-w-lg", children }: FormDialogProps) {
  function close() {
    if (!saving) onClose();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (saving || !canSave) return;
    onSubmit();
  }

  return (
    <Dialog open onOpenChange={close}>
      <DialogContent className={className} showCloseButton>
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-bold">{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        <form className="space-y-4" onSubmit={submit}>
          {children}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={saving} onClick={close}>
              Cancel
            </Button>
            <SubmitButton pending={saving} pendingLabel="Saving…" disabled={!canSave}>
              {submitLabel}
            </SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

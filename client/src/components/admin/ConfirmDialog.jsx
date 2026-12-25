"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// Asks before something that cannot be undone. Show it by rendering it: it is open while it is on
// the page, and it cannot be closed while the work runs.
export function ConfirmDialog({ title, description, confirmLabel, pendingLabel, pending, variant = "destructive", onConfirm, onClose }) {
  function close() {
    if (!pending) onClose();
  }

  return (
    <Dialog open onOpenChange={close}>
      <DialogContent className="sm:max-w-md" showCloseButton>
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-bold">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" disabled={pending} onClick={close}>Cancel</Button>
          <Button type="button" variant={variant} disabled={pending} onClick={onConfirm}>
            {pending ? pendingLabel : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

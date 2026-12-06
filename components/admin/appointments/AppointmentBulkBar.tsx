"use client";

import { CheckCheckIcon, Trash2Icon } from "lucide-react";
import { BulkActionBar } from "@/components/admin/BulkActionBar";
import { Button } from "@/components/ui/button";
import type { ConfirmDialogRequest } from "@/features/admin/hooks/useConfirmDialog";
import { useAdminStore } from "@/features/admin/stores/useAdminStore";
import { canBulkComplete } from "@/features/admin/utils/appointments";
import { toDateValue } from "@/features/admin/utils/dates";
import { plural } from "@/features/admin/utils/display";
import { useShowToast } from "@/hooks/useShowToast";
import type { Appointment } from "@/types/appointment";

type AppointmentBulkBarProps = {
  selected: Appointment[];
  ask: (request: ConfirmDialogRequest) => void;
  onDone: () => void;
};

// What else the admin should know before marking these completed: future ones, and skipped ones.
function completeNotes(items: Appointment[], changing: Appointment[]): string[] {
  const today = toDateValue(new Date());
  const future = changing.filter((item) => item.date > today).length;
  const skipped = items.length - changing.length;
  const notes: string[] = [];
  if (future === 1) notes.push("1 of them is still in the future.");
  if (future > 1) notes.push(`${future} of them are still in the future.`);
  if (skipped > 0) notes.push(`${plural(skipped, "selected appointment")} already completed or cancelled will stay as they are.`);
  return notes;
}

// The two bulk actions for ticked appointments. Both ask first and say exactly what will
// change, including what will be skipped.
export function AppointmentBulkBar({ selected, ask, onDone }: AppointmentBulkBarProps) {
  const completeAppointments = useAdminStore((s) => s.completeAppointments);
  const deleteAppointments = useAdminStore((s) => s.deleteAppointments);
  const showToast = useShowToast();

  const completeAll = () => {
    const changing = selected.filter((item) => canBulkComplete(item.status));
    if (changing.length === 0) {
      showToast({ title: "Nothing to update", description: "The selected appointments are already completed or cancelled.", type: "info" });
      return;
    }
    const what = plural(changing.length, "appointment");
    ask({
      title: `Mark ${what} as completed?`,
      description: ["Their status changes to Completed.", ...completeNotes(selected, changing)].join(" "),
      confirmLabel: `Mark ${what} completed`,
      confirmVariant: "default",
      onConfirm: () => {
        completeAppointments(changing.map((item) => item.id), { title: `${what} marked completed` });
        onDone();
      },
    });
  };

  const deleteAll = () => {
    const what = plural(selected.length, "appointment");
    ask({
      title: `Delete ${what}?`,
      description: `This permanently removes ${what}, with their questionnaire answers. This cannot be undone.`,
      confirmLabel: `Delete ${what}`,
      confirmVariant: "destructive",
      onConfirm: () => {
        deleteAppointments(selected.map((item) => item.id), { title: `${what} deleted` });
        onDone();
      },
    });
  };

  return (
    <BulkActionBar count={selected.length} noun={["appointment", "appointments"]} onClear={onDone}>
      <Button type="button" variant="secondary" size="sm" onClick={completeAll}>
        <CheckCheckIcon data-icon="inline-start" />
        Mark as completed
      </Button>
      <Button type="button" variant="destructive" size="sm" onClick={deleteAll}>
        <Trash2Icon data-icon="inline-start" />
        Delete all
      </Button>
    </BulkActionBar>
  );
}

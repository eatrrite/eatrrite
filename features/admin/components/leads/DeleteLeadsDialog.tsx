"use client";

import { ConfirmDialog } from "@/features/admin/components/ConfirmDialog";
import { useAdminSave } from "@/features/admin/hooks/useAdminSave";
import { deleteLeadsAction } from "@/features/admin/services/leadActions";
import type { Lead } from "@/types/lead";
import { plural } from "@/utils/plural";

// Deletes one lead or every ticked one. Their appointments go with them, so it says how many.
export function DeleteLeadsDialog({ leads, onClose }: { leads: Lead[]; onClose: () => void }) {
  const { saving, save } = useAdminSave();
  const what = plural(leads.length, "lead");
  const name = leads.length === 1 ? leads[0].name : what;
  const linked = leads.reduce((sum, lead) => sum + lead.appointmentCount, 0);
  const removes = linked > 0 ? `${what} and ${plural(linked, "linked appointment")}` : what;

  async function confirm() {
    const ids = leads.map((lead) => lead.id);
    const deleted = await save(() => deleteLeadsAction(ids), { pending: "Deleting…", done: `${what} deleted`, failed: "Not deleted" });
    if (deleted) onClose();
  }

  return (
    <ConfirmDialog
      title={`Delete ${name}?`}
      description={`This permanently removes ${removes}. This cannot be undone.`}
      confirmLabel={`Delete ${what}`}
      pendingLabel="Deleting…"
      pending={saving}
      onConfirm={confirm}
      onClose={onClose}
    />
  );
}

"use client";

import { Trash2Icon } from "lucide-react";
import { BulkActionBar } from "@/components/admin/BulkActionBar";
import { Button } from "@/components/ui/button";
import type { ConfirmDialogRequest } from "@/features/admin/hooks/useConfirmDialog";
import { useAdminStore } from "@/features/admin/stores/useAdminStore";
import { plural } from "@/features/admin/utils/display";
import type { Lead } from "@/types/lead";

type LeadBulkBarProps = {
  selected: Lead[];
  ask: (request: ConfirmDialogRequest) => void;
  onDone: () => void;
};

// The bulk delete for ticked leads. Says how many appointments go with the leads, before asking.
export function LeadBulkBar({ selected, ask, onDone }: LeadBulkBarProps) {
  const appointments = useAdminStore((s) => s.appointments);
  const deleteLeads = useAdminStore((s) => s.deleteLeads);

  const deleteAll = () => {
    const ids = new Set(selected.map((lead) => lead.id));
    const linked = appointments.filter((item) => ids.has(item.leadId)).length;
    const what = plural(selected.length, "lead");
    const removes = linked > 0 ? `${what} and their ${plural(linked, "appointment")}` : what;
    ask({
      title: `Delete ${what}?`,
      description: `This permanently removes ${removes}. This cannot be undone.`,
      confirmLabel: `Delete ${what}`,
      confirmVariant: "destructive",
      onConfirm: () => {
        deleteLeads([...ids], { title: `${what} deleted`, description: "They were removed from the lead list." });
        onDone();
      },
    });
  };

  return (
    <BulkActionBar count={selected.length} noun={["lead", "leads"]} onClear={onDone}>
      <Button type="button" variant="destructive" size="sm" onClick={deleteAll}>
        <Trash2Icon data-icon="inline-start" />
        Delete all
      </Button>
    </BulkActionBar>
  );
}

"use client";

import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { AdminPage } from "@/features/admin/components/AdminPage";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { BulkActionBar } from "@/features/admin/components/BulkActionBar";
import { DetailsPanel, showDetails } from "@/features/admin/components/DetailsPanel";
import { DeleteLeadsDialog } from "@/features/admin/components/leads/DeleteLeadsDialog";
import { LeadDetailsCard } from "@/features/admin/components/leads/LeadDetailsCard";
import { LeadFormDialog, type AgeLimits } from "@/features/admin/components/leads/LeadFormDialog";
import { LeadsTable } from "@/features/admin/components/leads/LeadsTable";
import { LeadsToolbar } from "@/features/admin/components/leads/LeadsToolbar";
import { StickyToolbar } from "@/features/admin/components/StickyToolbar";
import { Button } from "@/components/ui/button";
import { LEAD_LIST_DEFAULT_FILTERS } from "@/features/admin/constants/leads";
import { useBulkSelection } from "@/features/admin/hooks/useBulkSelection";
import { useSelectedRow } from "@/features/admin/hooks/useSelectedRow";
import { filterLeads } from "@/features/admin/utils/leads";
import type { Lead } from "@/types/lead";

// The leads: a list with filters, the open lead's details beside it, and the add, edit and delete dialogs.
export function LeadsPage({ leads, ages }: { leads: Lead[]; ages: AgeLimits }) {
  const [filters, setFilters] = useState(LEAD_LIST_DEFAULT_FILTERS);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Lead | null>(null);
  const [deleting, setDeleting] = useState<Lead[]>([]);
  const detailsRef = useRef<HTMLDivElement>(null);

  const rows = filterLeads(leads, filters);
  const { selected, select } = useSelectedRow(rows);
  const bulk = useBulkSelection(rows);

  function open(id: string) {
    select(id);
    showDetails(detailsRef.current);
  }

  function closeForm() {
    setCreating(false);
    setEditing(null);
  }

  return (
    <AdminPage>
      <AdminPageHeader eyebrow="Leads" title="Lead records" description="Keep a lightweight lead list ready for appointments.">
        <Button type="button" className="gap-1.5" onClick={() => setCreating(true)}>
          <Plus className="size-4" />
          Add lead
        </Button>
      </AdminPageHeader>

      <div className="space-y-4">
        <StickyToolbar>
          <LeadsToolbar filters={filters} onChange={setFilters} />
        </StickyToolbar>
        <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
          <LeadsTable
            rows={rows}
            hasLeads={leads.length > 0}
            filterKey={JSON.stringify(filters)}
            selectedId={selected?.id}
            bulk={bulk}
            onOpen={open}
            onEdit={setEditing}
            onDelete={(lead) => setDeleting([lead])}
          />
          <DetailsPanel ref={detailsRef}>
            <LeadDetailsCard lead={selected} onEdit={setEditing} onDelete={(lead) => setDeleting([lead])} />
          </DetailsPanel>
        </div>
        <BulkActionBar count={bulk.selectedRows.length} noun="lead" onClear={bulk.clear}>
          <Button type="button" variant="destructive" size="sm" onClick={() => setDeleting(bulk.selectedRows)}>
            Delete selected
          </Button>
        </BulkActionBar>
      </div>

      {creating || editing ? <LeadFormDialog lead={editing} ages={ages} onClose={closeForm} onSaved={select} /> : null}
      {deleting.length > 0 ? <DeleteLeadsDialog leads={deleting} onClose={() => setDeleting([])} /> : null}
    </AdminPage>
  );
}

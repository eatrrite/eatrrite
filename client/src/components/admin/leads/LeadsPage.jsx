"use client";

import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { AdminPage } from "@/components/admin/AdminPage";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { BulkActionBar } from "@/components/admin/BulkActionBar";
import { DetailsPanel, showDetails } from "@/components/admin/DetailsPanel";
import { DeleteLeadsDialog } from "@/components/admin/leads/DeleteLeadsDialog";
import { LeadDetailsCard } from "@/components/admin/leads/LeadDetailsCard";
import { LeadFormDialog } from "@/components/admin/leads/LeadFormDialog";
import { LeadsTable } from "@/components/admin/leads/LeadsTable";
import { LeadsToolbar } from "@/components/admin/leads/LeadsToolbar";
import { StickyToolbar } from "@/components/admin/StickyToolbar";
import { Button } from "@/components/ui/button";
import { LEAD_LIST_DEFAULT_FILTERS } from "@/constants/admin/leads";
import { useBulkSelection } from "@/hooks/admin/useBulkSelection";
import { useSelectedRow } from "@/hooks/admin/useSelectedRow";
import { filterLeads } from "@/utils/admin/leads";

// The leads: a list with filters, the open lead's details beside it, and the add, edit and delete dialogs.
export function LeadsPage({ leads, ages }) {
  const [filters, setFilters] = useState(LEAD_LIST_DEFAULT_FILTERS);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState([]);
  const detailsRef = useRef(null);

  const rows = filterLeads(leads, filters);
  const { selected, select } = useSelectedRow(rows);
  const bulk = useBulkSelection(rows);

  function open(id) {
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

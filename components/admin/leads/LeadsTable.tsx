"use client";

import { EmptyState } from "@/components/shared/EmptyState";
import { useCallback, useMemo, useState } from "react";
import { DataTable } from "@/components/admin/DataTable";
import { LeadBulkBar } from "@/components/admin/leads/LeadBulkBar";
import { LeadDetailsCard } from "@/components/admin/leads/LeadDetailsCard";
import { LeadFormDialog } from "@/components/admin/leads/LeadFormDialog";
import { LEAD_LIST_COLUMNS } from "@/components/admin/leads/leadColumns";
import { LeadsToolbar } from "@/components/admin/leads/LeadsToolbar";
import { ConfirmationModal } from "@/components/admin/ConfirmationModal";
import { StickyToolbar } from "@/components/admin/StickyToolbar";
import { useBulkSelection } from "@/features/admin/hooks/useBulkSelection";
import { useConfirmDialog } from "@/features/admin/hooks/useConfirmDialog";
import { useCreateRequest } from "@/features/admin/hooks/useCreateRequest";
import { useSelectedRow } from "@/features/admin/hooks/useSelectedRow";
import { DETAILS_PANEL_CLASS, useDetailsPanel } from "@/features/admin/hooks/useDetailsPanel";
import { LEAD_LIST_DEFAULT_FILTERS } from "@/features/admin/constants/leads";
import { useAdminStore } from "@/features/admin/stores/useAdminStore";
import type { Lead, LeadInput } from "@/types/lead";
import { leadSaveToast } from "@/features/admin/utils/toasts";
import { filterLeads } from "@/features/admin/utils/leads";

export function LeadsTable() {
  const leads = useAdminStore((s) => s.leads);
  const addLead = useAdminStore((s) => s.addLead);
  const updateLead = useAdminStore((s) => s.updateLead);
  const deleteLead = useAdminStore((s) => s.deleteLead);
  const [filters, setFilters] = useState(LEAD_LIST_DEFAULT_FILTERS);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Lead | null>(null);
  const { ask, props: confirmProps } = useConfirmDialog();

  const rows = useMemo(() => filterLeads(leads, filters), [leads, filters]);
  const getId = useCallback((lead: Lead) => lead.id, []);
  const [selectedId, selectRow, selected] = useSelectedRow(rows, getId);
  const { ref: detailsRef, reveal: revealDetails } = useDetailsPanel();
  const bulk = useBulkSelection(rows, getId);

  // "Add lead" in the page header opens the form here.
  useCreateRequest("lead", () => {
    setEditing(null);
    setOpen(true);
  });

  const startEdit = (lead: Lead) => {
    setEditing(lead);
    setOpen(true);
  };

  const save = (input: LeadInput) => {
    const { title, description } = leadSaveToast(editing, input);
    if (editing) updateLead(editing.id, input, { title, description });
    else addLead(input, { title, description });
  };

  const remove = (lead: Lead) => {
    ask({
      title: `Delete ${lead.name}?`,
      description:
        "This removes the lead and any linked appointments from the lead list.",
      confirmLabel: "Delete lead",
      onConfirm: () => {
        // The database removes the lead's appointments with it (on delete cascade).
        deleteLead(lead.id, {
          title: "Lead deleted",
          description: `${lead.name} was removed from the lead list.`,
        });
      },
    });
  };

  return (
    <div className="space-y-4">
      <StickyToolbar>
        <LeadsToolbar filters={filters} onChange={setFilters} />
      </StickyToolbar>
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <DataTable
          columns={LEAD_LIST_COLUMNS}
          rows={rows}
          getRowId={getId}
          selectedRowId={selectedId}
          onRowSelect={(lead) => {
            selectRow(lead.id);
            revealDetails();
          }}
          resetKey={JSON.stringify(filters)}
          selection={bulk.selection}
          rowActions={(lead) => ({ onEdit: () => startEdit(lead), onDelete: () => remove(lead) })}
          rowLabel={(lead) => lead.name}
          minWidthClass="min-w-[18rem]"
          empty={
            leads.length === 0 ? (
              <EmptyState image="leads" title="No leads yet" description="Leads appear here when someone books on the website, or add one yourself." />
            ) : (
              <EmptyState image="search" title="No leads match" description="Try a different search or age filter." />
            )
          }
        />
        <div ref={detailsRef} className={DETAILS_PANEL_CLASS}>
          <LeadDetailsCard
            lead={selected}
            onEdit={() => selected && startEdit(selected)}
            onDelete={() => selected && remove(selected)}
          />
        </div>
      </div>
      <LeadFormDialog
        open={open}
        lead={editing}
        onClose={() => setOpen(false)}
        onSave={save}
      />
      <LeadBulkBar selected={bulk.selectedRows} ask={ask} onDone={bulk.clear} />
      {confirmProps ? <ConfirmationModal {...confirmProps} /> : null}
    </div>
  );
}

import { deleteLeadAction, saveLeadAction } from "@/features/admin/services/adminActions";
import { deleteLeadsAction } from "@/features/admin/services/bulkActions";
import { saveOrRevert, type SaveNotice } from "@/features/admin/stores/saveOrRevert";
import type { Appointment } from "@/types/appointment";
import type { Lead, LeadInput } from "@/types/lead";

type LeadSlice = { leads: Lead[]; appointments: Appointment[] };
type SetState = (partial: Partial<LeadSlice> | ((state: LeadSlice) => Partial<LeadSlice>)) => void;
type GetState = () => LeadSlice;

// Leads: shown at once, saved to Neon, undone if saving fails. Deleting a lead deletes their
// appointments too, as the database does (on delete cascade).
export function createLeadActions(set: SetState, get: GetState) {
  return {
    getLead: (id: string) => get().leads.find((lead) => lead.id === id),

    addLead: (input: LeadInput, notice: SaveNotice) => {
      const now = new Date().toISOString();
      const lead: Lead = { ...input, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
      set((s) => ({ leads: [lead, ...s.leads] }));
      saveOrRevert(saveLeadAction(lead), () => set((s) => ({ leads: s.leads.filter((item) => item.id !== lead.id) })), notice);
      return lead;
    },

    updateLead: (id: string, input: LeadInput, notice: SaveNotice) => {
      const before = get().leads;
      const current = before.find((item) => item.id === id);
      if (!current) return;
      const next: Lead = { ...current, ...input, updatedAt: new Date().toISOString() };
      set({ leads: before.map((item) => (item.id === id ? next : item)) });
      saveOrRevert(saveLeadAction(next), () => set({ leads: before }), notice);
    },

    deleteLead: (id: string, notice: SaveNotice) => {
      const { leads, appointments } = get();
      set({ leads: leads.filter((item) => item.id !== id), appointments: appointments.filter((item) => item.leadId !== id) });
      saveOrRevert(deleteLeadAction(id), () => set({ leads, appointments }), notice);
    },

    deleteLeads: (ids: string[], notice: SaveNotice) => {
      const { leads, appointments } = get();
      const gone = new Set(ids);
      set({ leads: leads.filter((item) => !gone.has(item.id)), appointments: appointments.filter((item) => !gone.has(item.leadId)) });
      saveOrRevert(deleteLeadsAction(ids), () => set({ leads, appointments }), notice);
    },
  };
}

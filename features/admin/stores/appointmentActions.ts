import { deleteAppointmentAction, saveAppointmentAction } from "@/features/admin/services/adminActions";
import { completeAppointmentsAction, deleteAppointmentsAction, setAppointmentsPaymentAction } from "@/features/admin/services/bulkActions";
import { saveOrRevert, type SaveNotice } from "@/features/admin/stores/saveOrRevert";
import { canBulkComplete } from "@/features/admin/utils/appointments";
import type { BookingSettings } from "@/features/appointment/types/slots";
import { adminSlotError, adminSlotTimes } from "@/features/appointment/utils/appointmentSlots";
import type { Appointment, AppointmentInput, PaymentStatus } from "@/types/appointment";
import type { DaySchedule } from "@/types/schedule";
import type { ActionResult } from "@/utils/actionResult";

type AppointmentSlice = { days: DaySchedule[]; appointments: Appointment[]; settings: BookingSettings };
type SetState = (partial: Partial<AppointmentSlice> | ((state: AppointmentSlice) => Partial<AppointmentSlice>)) => void;
type GetState = () => AppointmentSlice;

// Appointments. Saving checks the booking rules first (only working-hour times, no two in the
// same blocked span), then the server checks again against the database and the store updates
// once it answers. Deletes and bulk changes show at once and are undone if saving fails.
export function createAppointmentActions(set: SetState, get: GetState) {
  return {
    slotsFor: (date: string, ignoreId?: string) => {
      const { days, appointments, settings } = get();
      return adminSlotTimes(date, days, appointments, settings, ignoreId);
    },

    saveAppointment: async (input: AppointmentInput, id?: string): Promise<ActionResult> => {
      const { days, appointments, settings } = get();
      const original = id ? appointments.find((item) => item.id === id) : undefined;
      const problem = adminSlotError(input, days, appointments, settings, original);
      if (problem) return { ok: false, error: problem };

      const result = await saveAppointmentAction(input, id);
      if (!result.ok) return result;
      const saved = result.appointment;
      if (id) set((s) => ({ appointments: s.appointments.map((item) => (item.id === id ? saved : item)) }));
      else set((s) => ({ appointments: [saved, ...s.appointments] }));
      return { ok: true };
    },

    deleteAppointment: (id: string, notice: SaveNotice) => {
      const before = get().appointments;
      set({ appointments: before.filter((item) => item.id !== id) });
      saveOrRevert(deleteAppointmentAction(id), () => set({ appointments: before }), notice);
    },

    deleteAppointments: (ids: string[], notice: SaveNotice) => {
      const before = get().appointments;
      const gone = new Set(ids);
      set({ appointments: before.filter((item) => !gone.has(item.id)) });
      saveOrRevert(deleteAppointmentsAction(ids), () => set({ appointments: before }), notice);
    },

    // Same rule as the server: only upcoming and not-attended ones change.
    completeAppointments: (ids: string[], notice: SaveNotice) => {
      const before = get().appointments;
      const picked = new Set(ids);
      const now = new Date().toISOString();
      const complete = (item: Appointment): Appointment => ({ ...item, status: "completed", updatedAt: now });
      set({ appointments: before.map((item) => (picked.has(item.id) && canBulkComplete(item.status) ? complete(item) : item)) });
      saveOrRevert(completeAppointmentsAction(ids), () => set({ appointments: before }), notice);
    },

    // Paid, due or refunded; paid_at as the server keeps it (cleared only when due).
    setAppointmentsPayment: (ids: string[], status: PaymentStatus, notice: SaveNotice) => {
      const before = get().appointments;
      const picked = new Set(ids);
      const now = new Date().toISOString();
      const paidAt = (item: Appointment) => (status === "due" ? undefined : (item.paidAt ?? now));
      const withPayment = (item: Appointment): Appointment => ({ ...item, paymentStatus: status, paidAt: paidAt(item), updatedAt: now });
      set({ appointments: before.map((item) => (picked.has(item.id) ? withPayment(item) : item)) });
      saveOrRevert(setAppointmentsPaymentAction(ids, status), () => set({ appointments: before }), notice);
    },
  };
}

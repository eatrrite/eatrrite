"use client";

import { create } from "zustand";
import { savePreferencesAction } from "@/features/admin/services/adminActions";
import { updateProfileAction, type ProfileInput } from "@/features/admin/services/profileActions";
import { DEFAULT_ADMIN_SETTINGS } from "@/features/admin/constants/settings";
import { createAppointmentActions } from "@/features/admin/stores/appointmentActions";
import { createHiddenSlotActions } from "@/features/admin/stores/hiddenSlotActions";
import { createLeadActions } from "@/features/admin/stores/leadActions";
import { saveOrRevert, type SaveNotice } from "@/features/admin/stores/saveOrRevert";
import { createScheduleActions } from "@/features/admin/stores/scheduleActions";
import { createTodoActions } from "@/features/admin/stores/todoActions";
import type { AdminData } from "@/features/admin/types/adminData";
import type { AdminSettings, AdminSettingsKey } from "@/features/admin/types/settings";
import type { Todo, TodoInput } from "@/features/admin/types/todos";
import { weekHasProblems } from "@/features/admin/utils/schedule";
import { DEFAULT_BOOKING_SETTINGS } from "@/features/appointment/constants/appointment-settings";
import type { QuestionnaireQuestion } from "@/features/appointment/types/questionnaire";
import type { BookingSettings, OccupiedSlot } from "@/features/appointment/types/slots";
import type { Profile } from "@/features/auth/types";
import type { Appointment, AppointmentInput, PaymentStatus } from "@/types/appointment";
import type { Lead, LeadInput } from "@/types/lead";
import type { DaySchedule, ScheduleTimeSlot, Weekday } from "@/types/schedule";
import type { ActionResult } from "@/utils/actionResult";

// The admin's in-memory copy of the Neon data. The admin layout fills it on every page load
// (hydrate); each action updates it and saves to Neon. Nothing is kept in the browser.
type AdminState = AdminSettings & {
  profile: Profile | null;
  leads: Lead[];
  appointments: Appointment[];
  days: DaySchedule[];
  todos: Todo[];
  settings: BookingSettings;
  services: string[];
  questions: QuestionnaireQuestion[];
  hiddenSlots: OccupiedSlot[];
  hydrate: (data: AdminData) => void;
  getLead: (id: string) => Lead | undefined;
  addLead: (input: LeadInput, notice: SaveNotice) => Lead;
  updateLead: (id: string, input: LeadInput, notice: SaveNotice) => void;
  deleteLead: (id: string, notice: SaveNotice) => void;
  deleteAppointment: (id: string, notice: SaveNotice) => void;
  deleteLeads: (ids: string[], notice: SaveNotice) => void;
  deleteAppointments: (ids: string[], notice: SaveNotice) => void;
  completeAppointments: (ids: string[], notice: SaveNotice) => void;
  setAppointmentsPayment: (ids: string[], status: PaymentStatus, notice: SaveNotice) => void;
  slotsFor: (date: string, ignoreId?: string) => string[];
  saveAppointment: (input: AppointmentInput, id?: string) => Promise<ActionResult>;
  setDayOpen: (day: Weekday, isOpen: boolean) => void;
  addDaySlot: (day: Weekday) => void;
  updateDaySlot: (day: Weekday, slotId: string, patch: Partial<Omit<ScheduleTimeSlot, "id">>) => void;
  removeDaySlot: (day: Weekday, slotId: string) => void;
  addTodo: (input: TodoInput) => Todo;
  updateTodo: (id: string, input: TodoInput) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  setSetting: (key: AdminSettingsKey, value: boolean, notice: SaveNotice) => void;
  /** Saves the admin's name, mobile and address; the profile updates once Neon confirms. */
  saveProfile: (input: ProfileInput) => Promise<ActionResult>;
  isSlotHidden: (date: string, time: string) => boolean;
  toggleSlotHidden: (date: string, time: string) => void;
};

const preferencesOf = (state: AdminSettings): AdminSettings => ({
  emailReminders: state.emailReminders,
  smsReminders: state.smsReminders,
  appointmentEmails: state.appointmentEmails,
  marketingEmails: state.marketingEmails,
  desktopNotifications: state.desktopNotifications,
  weeklyDigest: state.weeklyDigest,
});

export const useAdminStore = create<AdminState>()((set, get) => ({
  ...DEFAULT_ADMIN_SETTINGS,
  profile: null,
  leads: [],
  appointments: [],
  days: [],
  todos: [],
  settings: DEFAULT_BOOKING_SETTINGS,
  services: [],
  questions: [],
  hiddenSlots: [],
  // Fresh data from the server. Hours being edited with a problem still to fix are not saved
  // yet, so they stay as they are on screen instead of the server's copy.
  hydrate: ({ preferences, ...data }) =>
    set({ ...preferences, ...data, days: weekHasProblems(get().days) ? get().days : data.days }),
  ...createLeadActions(set, get),
  ...createAppointmentActions(set, get),
  ...createScheduleActions(set, get),
  ...createTodoActions(set, get),
  ...createHiddenSlotActions(set, get),
  saveProfile: async (input) => {
    const result = await updateProfileAction(input);
    if (result.ok) set({ profile: result.profile });
    return result;
  },
  setSetting: (key, value, notice) => {
    const before = preferencesOf(get());
    const next = { ...before, [key]: value };
    set(next);
    saveOrRevert(savePreferencesAction(next), () => set(before), notice);
  },
}));

import type { QuestionnaireQuestion } from "@/features/appointment/types/questionnaire";
import type { BookingSettings, OccupiedSlot } from "@/features/appointment/types/slots";
import type { Profile } from "@/features/auth/types";
import type { AdminSettings } from "@/features/admin/types/settings";
import type { Todo } from "@/features/admin/types/todos";
import type { Appointment } from "@/types/appointment";
import type { Lead } from "@/types/lead";
import type { DaySchedule } from "@/types/schedule";

/** Everything the admin pages show, loaded from Neon once per page load. */
export type AdminData = {
  profile: Profile;
  leads: Lead[];
  appointments: Appointment[];
  days: DaySchedule[];
  todos: Todo[];
  preferences: AdminSettings;
  settings: BookingSettings;
  services: string[];
  questions: QuestionnaireQuestion[];
  /** Start times hidden from the website, today on. */
  hiddenSlots: OccupiedSlot[];
};

import { saveScheduleAction } from "@/features/admin/services/adminActions";
import { NEW_WINDOW } from "@/features/admin/constants/schedule";
import { saveOrRevert } from "@/features/admin/stores/saveOrRevert";
import { patchSlot, weekHasProblems } from "@/features/admin/utils/schedule";
import type { DaySchedule, ScheduleTimeSlot, Weekday } from "@/types/schedule";

type ScheduleSlice = { days: DaySchedule[] };
type SetState = (partial: Partial<ScheduleSlice>) => void;
type GetState = () => ScheduleSlice;

const DEFAULT_SLOT = (): ScheduleTimeSlot => ({ id: crypto.randomUUID(), ...NEW_WINDOW });

const mapDay = (days: DaySchedule[], day: Weekday, update: (item: DaySchedule) => DaySchedule) =>
  days.map((item) => (item.day === day ? update(item) : item));

// Weekly hours: every change shows at once and the whole week is saved to Neon. While a window
// has a problem (end not after start, or an overlap) the change stays on screen with its message
// and nothing is saved; the next change that fixes it saves the week.
export function createScheduleActions(set: SetState, get: GetState) {
  const change = (update: (days: DaySchedule[]) => DaySchedule[]) => {
    const before = get().days;
    const next = update(before);
    set({ days: next });
    if (weekHasProblems(next)) return;
    saveOrRevert(saveScheduleAction(next), () => set({ days: before }), { title: "Schedule saved", description: "The website shows the new hours." });
  };

  return {
    setDayOpen: (day: Weekday, isOpen: boolean) =>
      change((days) =>
        mapDay(days, day, (item) => ({ ...item, isOpen, slots: isOpen && item.slots.length === 0 ? [DEFAULT_SLOT()] : item.slots })),
      ),
    addDaySlot: (day: Weekday) => change((days) => mapDay(days, day, (item) => ({ ...item, slots: [...item.slots, DEFAULT_SLOT()] }))),
    updateDaySlot: (day: Weekday, slotId: string, patch: Partial<Omit<ScheduleTimeSlot, "id">>) =>
      change((days) =>
        mapDay(days, day, (item) => ({ ...item, slots: item.slots.map((slot) => (slot.id === slotId ? patchSlot(slot, patch) : slot)) })),
      ),
    removeDaySlot: (day: Weekday, slotId: string) =>
      change((days) => mapDay(days, day, (item) => ({ ...item, slots: item.slots.filter((slot) => slot.id !== slotId) }))),
  };
}

"use client";

import { AppointmentStatusBadge } from "@/features/admin/components/appointments/AppointmentStatusBadge";
import { APPOINTMENT_BLOCK_CLASS } from "@/features/admin/constants/calendar";
import type { BlockPlace } from "@/features/admin/types/calendar";
import { blockStyle } from "@/features/admin/utils/calendarOverlap";
import { formatTimeRange } from "@/features/admin/utils/calendarTimeline";
import type { Appointment } from "@/types/appointment";
import { cn } from "cn";

/** Space between a block and the edges of its column. */
const WEEK_PAD_PX = 2;
const DAY_PAD_PX = 8;

type CalendarAppointmentBlockProps = {
  appointment: Appointment;
  place: BlockPlace;
  meetingMinutes: number;
  /** Day view: room for the service and the status. */
  wide: boolean;
  onOpen: () => void;
};

// One appointment on the week or day timeline. It is as tall as the time it reserves (the call and
// the prep), while the hours written on it are the call's.
export function CalendarAppointmentBlock({ appointment, place, meetingMinutes, wide, onOpen }: CalendarAppointmentBlockProps) {
  const { leadName, service, status, time } = appointment;
  const timeRange = formatTimeRange(time, meetingMinutes);
  const shared = place.cols > 1;

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation(); // the week column under it selects the day
        onOpen();
      }}
      title={`${leadName} · ${timeRange} · ${service}`}
      style={blockStyle(place, wide ? DAY_PAD_PX : WEEK_PAD_PX)}
      className={cn(
        "absolute z-[1] flex justify-between overflow-hidden border-l-4 text-left shadow-xs transition-opacity hover:z-[2] hover:opacity-90",
        wide ? "items-center gap-3 rounded-lg px-3 py-1.5" : "rounded-md px-1.5 py-1",
        APPOINTMENT_BLOCK_CLASS[status],
      )}
    >
      <span className="min-w-0 flex-1">
        <span className={cn("block truncate leading-tight font-semibold", wide ? "text-sm" : "text-xs")}>{leadName}</span>
        {wide ? <span className="mt-0.5 block truncate text-xs leading-tight opacity-80">{timeRange} · {service}</span> : null}
        {!wide && !shared ? <span className="mt-0.5 block truncate text-[10px] leading-tight opacity-80">{timeRange}</span> : null}
      </span>
      {wide && !shared ? (
        <span className="hidden shrink-0 min-[380px]:inline-flex">
          <AppointmentStatusBadge status={status} />
        </span>
      ) : null}
    </button>
  );
}

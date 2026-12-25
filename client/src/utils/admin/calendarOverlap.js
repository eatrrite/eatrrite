import { timelineSpan } from "@/utils/admin/calendarTimeline";

// Puts appointments on the week and day timelines, side by side when they overlap.

const bottom = (block) => block.span.topPx + block.span.heightPx;

/** Blocks in chains of overlaps. Blocks that only touch at an edge are not in the same chain. */
function groupOverlaps(blocks) {
  const groups = [];
  for (const block of blocks) {
    const last = groups.at(-1);
    const overlaps = last?.some((other) => bottom(other) > block.span.topPx);
    if (last && overlaps) last.push(block);
    else groups.push([block]);
  }
  return groups;
}

/** Splits one chain into columns: each block takes the first column that is free by its start. */
function placeGroup(group) {
  const columnEnds = [];
  const columns = group.map((block) => {
    const free = columnEnds.findIndex((end) => end <= block.span.topPx);
    const col = free === -1 ? columnEnds.length : free;
    columnEnds[col] = bottom(block);
    return col;
  });
  return group.map(({ appointment, span }, index) => ({ appointment, place: { ...span, col: columns[index], cols: columnEnds.length } }));
}

/** One day's appointments with their places. Those outside the timeline's hours are left out. */
export function placeAppointments(appointments, blockMinutes) {
  const blocks = appointments.flatMap((appointment) => {
    const span = timelineSpan(appointment.time, blockMinutes);
    return span ? [{ appointment, span }] : [];
  });
  const byStart = blocks.sort((a, b) => a.span.topPx - b.span.topPx || a.appointment.id.localeCompare(b.appointment.id));
  return groupOverlaps(byStart).flatMap(placeGroup);
}

/** The block's position in its day column, with `padPx` at the sides and a small gap between columns. */
export function blockStyle({ topPx, heightPx, col, cols }, padPx) {
  const room = `(100% - ${padPx * 2}px)`;
  const gap = cols > 1 ? 2 : 0;
  return { top: topPx, height: heightPx, left: `calc(${padPx}px + ${room} * ${col} / ${cols})`, width: `calc(${room} / ${cols} - ${gap}px)` };
}

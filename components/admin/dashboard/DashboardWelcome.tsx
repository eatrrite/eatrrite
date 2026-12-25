"use client";

import { format, parseISO } from "date-fns";
import { motion } from "framer-motion";
import { CalendarCheck, CalendarDays, Clock3, Leaf, Salad, Sprout, type LucideIcon } from "lucide-react";
import type { Appointment } from "@/types/appointment";
import { formatTime, nowIst, toMinutes } from "@/utils/dateTime";
import { plural } from "@/utils/plural";

const DRIFT = [
  { Icon: Salad, className: "right-[6%] top-[14%] w-20", rotate: -12 },
  { Icon: Leaf, className: "right-[22%] bottom-[-10%] w-24", rotate: 18 },
  { Icon: Sprout, className: "right-[38%] top-[8%] hidden w-14 lg:block", rotate: -6 },
];

function greetingAt(minutes: number): string {
  if (minutes < 12 * 60) return "Good Morning,";
  if (minutes < 17 * 60) return "Good Afternoon,";
  return "Good Evening,";
}

// The time of the next consultation still to come today, or undefined.
function nextTime(today: Appointment[], minutes: number): string | undefined {
  const upcoming = today.filter((item) => item.status === "upcoming" && toMinutes(item.time) >= minutes);
  return upcoming.map((item) => item.time).sort()[0];
}

function Chip({ icon: Icon, children }: { icon: LucideIcon; children: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-sm text-white/90 backdrop-blur-sm">
      <Icon aria-hidden className="size-4 text-accent" />
      {children}
    </span>
  );
}

// The dashboard's welcome band: the website's teal with a gold rule and drifting food outlines,
// the greeting in the handwritten eyebrow, and today's numbers as glass chips.
export function DashboardWelcome({ name, appointments }: { name: string; appointments: Appointment[] }) {
  const { date, minutes } = nowIst();
  const today = appointments.filter((item) => item.date === date && item.status !== "cancelled");
  const next = nextTime(today, minutes);

  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-primary to-primary-dark px-6 py-7 text-white shadow-admin-hero sm:px-9 sm:py-9">
      <div aria-hidden className="absolute -top-24 -right-16 -z-10 size-72 rounded-full bg-accent/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden sm:block">
        {DRIFT.map(({ Icon, className, rotate }, index) => (
          <motion.div
            key={className}
            className={`absolute text-white/10 ${className}`}
            animate={{ y: [0, -10, 0], rotate: [rotate - 2, rotate + 3, rotate - 2] }}
            transition={{ duration: 8 + index, repeat: Infinity, ease: "easeInOut" }}
          >
            <Icon strokeWidth={1.2} className="h-auto w-full" />
          </motion.div>
        ))}
      </div>

      <p className="m-0 type-eyebrow text-accent">{greetingAt(minutes)}</p>
      <h2 className="mt-2 font-heading text-[1.9rem] leading-tight font-bold tracking-tight text-white sm:text-[2.4rem]">
        {name} <span aria-hidden>👋</span>
      </h2>
      <span aria-hidden className="mt-4 block h-[3px] w-12 rounded-full bg-accent" />
      <p className="mt-4 mb-0 max-w-xl text-white/80">Here&apos;s what&apos;s happening at Eat Rrite today.</p>

      <div className="mt-6 flex flex-wrap gap-2.5">
        <Chip icon={CalendarDays}>{format(parseISO(date), "EEEE, d MMMM")}</Chip>
        <Chip icon={CalendarCheck}>{`${plural(today.length, "consultation")} today`}</Chip>
        <Chip icon={Clock3}>{next ? `Next at ${formatTime(next)}` : "No more today"}</Chip>
      </div>
    </section>
  );
}

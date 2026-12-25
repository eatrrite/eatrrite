import { Avatar } from "@/components/shared/Avatar";
import type { Lead } from "@/types/lead";

export type Person = Pick<Lead, "name" | "phone" | "age" | "gender">;

// Whose answers these are, above the questions.
export function PersonSummary({ person }: { person: Person }) {
  const age = person.age ? `${person.age} years` : "";
  const details = [person.gender, age, person.phone].filter(Boolean).join(" · ");

  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-white px-3.5 py-3">
      <Avatar name={person.name} className="size-10" />
      <div className="min-w-0">
        <p className="m-0 truncate text-sm font-semibold text-foreground">{person.name}</p>
        <p className="m-0 truncate text-xs text-muted-foreground">{details}</p>
      </div>
    </div>
  );
}

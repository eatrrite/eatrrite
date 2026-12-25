import { Search } from "lucide-react";

type TableSearchInputProps = {
  /** What is searched, e.g. "leads". */
  noun: string;
  value: string;
  onChange: (value: string) => void;
};

// The search box above a list.
export function TableSearchInput({ noun, value, onChange }: TableSearchInputProps) {
  return (
    <label className="relative w-full min-w-0 sm:mr-auto sm:w-auto sm:min-w-52 sm:flex-1 sm:max-w-96">
      <span className="sr-only">Search {noun}</span>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={`Search ${noun}...`}
        className="h-9 w-full rounded-full sm:h-8 border border-border bg-card py-1.5 pr-4 pl-9 text-sm shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />
    </label>
  );
}

import type { ReactNode } from "react";

type AdminPageHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  /** An "Add …" button or a note, right of the title on wide screens. */
  children?: ReactNode;
};

// The title row of an admin page.
export function AdminPageHeader({ eyebrow, title, description, children }: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <p className="type-eyebrow">{eyebrow}</p>
        <h2 className="mt-1 font-heading text-[1.75rem] leading-tight font-bold tracking-tight text-ink sm:text-[2.15rem]">{title}</h2>
        {/* The gold rule the website and emails put under a heading. */}
        <span aria-hidden className="mt-3 block h-[3px] w-12 rounded-full bg-accent" />
        <p className="mt-2 mb-0 max-w-2xl text-muted-foreground">{description}</p>
      </div>
      {children ? <div className="w-full shrink-0 md:w-auto">{children}</div> : null}
    </div>
  );
}

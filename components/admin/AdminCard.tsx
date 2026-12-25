import type { ReactNode } from "react";
import { ICON_TONES, type IconTone } from "@/features/admin/constants/styles";
import { cn } from "cn";

type AdminCardProps = {
  children: ReactNode;
  className?: string;
};

export function AdminCard({ children, className }: AdminCardProps) {
  return (
    <section
      className={cn(
        "relative flex h-full min-w-0 flex-col rounded-2xl border border-border/80 bg-card p-4 shadow-panel transition-[border-color,box-shadow] duration-300 hover:border-primary/20 hover:shadow-[0_20px_44px_-26px_rgba(1,78,78,0.4)] sm:p-5",
        className,
      )}
    >
      {children}
    </section>
  );
}

type AdminCardHeaderProps = {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  tone?: IconTone;
};

export function AdminCardHeader({
  icon,
  title,
  subtitle,
  action,
  tone = "teal",
}: AdminCardHeaderProps) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        <span className={cn("mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-black/5 ring-inset", ICON_TONES[tone])}>
          {icon}
        </span>
        <div className="min-w-0">
          <h3 className="font-heading text-lg font-bold text-ink">
            {title}
          </h3>
          {subtitle ? (
            <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

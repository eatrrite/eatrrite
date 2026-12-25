import { Mail, MapPin, Phone } from "lucide-react";
import { CardBand } from "@/features/admin/components/CardBand";
import { ContactLine } from "@/features/admin/components/ContactLine";
import { EditDeleteButtons } from "@/features/admin/components/EditDeleteButtons";
import { RecordDates } from "@/features/admin/components/RecordDates";
import { EmptyState } from "@/components/shared/EmptyState";
import type { Lead } from "@/types/lead";
import { getInitials } from "@/utils/name";

type LeadDetailsCardProps = {
  lead: Lead | null;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
};

export function LeadDetailsCard({ lead, onEdit, onDelete }: LeadDetailsCardProps) {
  if (!lead) {
    return (
      <aside className="flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-border bg-card p-6">
        <EmptyState size="sm" image="leads" title="No lead selected" description="Pick one from the list to see their details." />
      </aside>
    );
  }

  const age = lead.age ? `${lead.age} years` : "";
  const summary = [age, lead.gender, lead.profession].filter(Boolean).join(" · ");

  return (
    <aside className="flex flex-col gap-4 overflow-hidden rounded-2xl border border-border/80 bg-card p-5 shadow-panel">
      <CardBand>
        <span className="relative inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-accent font-heading text-sm font-bold text-ink ring-4 ring-white/15">
          {getInitials(lead.name)}
        </span>
        <div className="relative min-w-0 flex-1">
          <p className="m-0 type-eyebrow text-lg text-accent">Lead</p>
          <p className="truncate font-heading text-xl font-bold text-white">{lead.name}</p>
          <p className="mt-0.5 text-sm text-white/75">{summary}</p>
        </div>
      </CardBand>
      <div className="space-y-2.5 rounded-xl border border-border bg-background px-3.5 py-3">
        <ContactLine icon={Phone} value={lead.phone} />
        <ContactLine icon={Mail} value={lead.email} missing="Email not provided" />
        <ContactLine icon={MapPin} value={lead.address} missing="Address not provided" />
      </div>
      <RecordDates createdAt={lead.createdAt} updatedAt={lead.updatedAt} />
      <EditDeleteButtons onEdit={() => onEdit(lead)} onDelete={() => onDelete(lead)} />
    </aside>
  );
}

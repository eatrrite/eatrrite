"use client";

import { useState } from "react";
import { KeyRound, Mail, MapPin, Pencil, Phone } from "lucide-react";
import { ProfileFormDialog } from "@/features/admin/components/account/ProfileFormDialog";
import { CardBand } from "@/features/admin/components/CardBand";
import { ContactLine } from "@/features/admin/components/ContactLine";
import { Button } from "@/components/ui/button";
import { useAdminSave } from "@/features/admin/hooks/useAdminSave";
import { sendMyResetLinkAction } from "@/features/auth/services/passwordActions";
import type { Profile } from "@/features/auth/types";
import { getInitials } from "@/utils/name";

// The admin's own card: details, Edit profile, and a password reset link sent to their email.
export function ProfileHeroCard({ profile }: { profile: Profile }) {
  const [editing, setEditing] = useState(false);
  const { saving, save } = useAdminSave();

  function sendResetLink() {
    save(sendMyResetLinkAction, {
      pending: "Sending the reset link…",
      done: `Reset link sent. Check ${profile.email} to set a new password.`,
      failed: "Link not sent",
    });
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-border/80 bg-card p-5 shadow-panel">
      <CardBand>
        <span className="relative inline-flex size-14 shrink-0 items-center justify-center rounded-full bg-accent font-heading text-base font-bold text-ink ring-4 ring-white/15">
          {getInitials(profile.name)}
        </span>
        <div className="relative min-w-0">
          <p className="m-0 type-eyebrow text-lg text-accent">Admin</p>
          <p className="truncate font-heading text-2xl font-bold text-white">{profile.name}</p>
        </div>
      </CardBand>
      <div className="mt-5 space-y-2.5 rounded-xl border border-border bg-background px-3.5 py-3">
        <ContactLine icon={Mail} value={profile.email} />
        <ContactLine icon={Phone} value={profile.mobile} missing="Mobile not added" />
        <ContactLine icon={MapPin} value={profile.address} missing="Address not added" />
      </div>
      <div className="mt-5 flex flex-wrap gap-2.5">
        <Button type="button" onClick={() => setEditing(true)}>
          <Pencil data-icon="inline-start" />
          Edit profile
        </Button>
        <Button type="button" variant="outline" disabled={saving} onClick={sendResetLink}>
          <KeyRound data-icon="inline-start" />
          Reset password
        </Button>
      </div>
      {editing ? <ProfileFormDialog profile={profile} onClose={() => setEditing(false)} /> : null}
    </section>
  );
}

"use client";

import { Copy, Link2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminSave } from "@/features/admin/hooks/useAdminSave";
import { createMeetLinkAction } from "@/features/admin/services/meetActions";
import type { Appointment } from "@/types/appointment";
import { copyText } from "@/utils/copyText";

// The Google Meet link in the appointment details, with buttons to copy it or make a new one.
export function AppointmentMeetLink({ appointment }: { appointment: Appointment }) {
  const { saving, save } = useAdminSave();
  const { id, meetLink, status } = appointment;

  function generate() {
    save(() => createMeetLinkAction(id), { pending: "Creating Google Meet link…", done: "Meet link created", failed: "Meet link not created" });
  }

  if (!meetLink) {
    return (
      <div className="space-y-2">
        <p className="m-0 text-sm text-muted-foreground">No Meet link yet. It is made when the lead sends the questionnaire.</p>
        {status !== "cancelled" ? (
          <Button type="button" size="sm" variant="outline" disabled={saving} onClick={generate}>
            <Link2 className="size-3.5" />
            Generate Meet link
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <a href={meetLink} target="_blank" rel="noreferrer" className="text-sm break-all text-primary underline-offset-2 hover:underline">
        {meetLink}
      </a>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" onClick={() => copyText(meetLink, "Meet link copied")}>
          <Copy className="size-3.5" />
          Copy link
        </Button>
        <Button type="button" size="sm" variant="ghost" disabled={saving} onClick={generate}>
          <RefreshCw className="size-3.5" />
          Generate a new link
        </Button>
      </div>
    </div>
  );
}

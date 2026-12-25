"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Copy, Link2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createMeetLink } from "@/services/admin/appointmentsService";
import { copyText } from "@/utils/shared/copyText";
import { showToast } from "@/utils/shared/showToast";

// The Google Meet link in the appointment details, with buttons to copy it or make a new one.
export function AppointmentMeetLink({ appointment }) {
  const queryClient = useQueryClient();
  const { id, meetLink, status } = appointment;

  const newLink = useMutation({
    mutationFn: () => createMeetLink(id),
    onMutate: () => showToast("pending", "Creating Google Meet link…"),
    onSuccess: async (_data, _values, toastId) => {
      await queryClient.invalidateQueries();
      showToast("success", "Meet link created", { id: toastId });
    },
    onError: (error, _values, toastId) => showToast("error", "Meet link not created", { id: toastId, description: error.message }),
  });

  if (!meetLink) {
    return (
      <div className="space-y-2">
        <p className="m-0 text-sm text-muted-foreground">No Meet link yet. It is made when the lead sends the questionnaire.</p>
        {status !== "cancelled" ? (
          <Button type="button" size="sm" variant="outline" disabled={newLink.isPending} onClick={() => newLink.mutate()}>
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
        <Button type="button" size="sm" variant="ghost" disabled={newLink.isPending} onClick={() => newLink.mutate()}>
          <RefreshCw className="size-3.5" />
          Generate a new link
        </Button>
      </div>
    </div>
  );
}

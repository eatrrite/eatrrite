"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { sendEnquiry } from "@/services/contact/enquiryService";
import { showToast } from "@/utils/shared/showToast";

// Sends the contact form: consent first, a "Sending…" toast, then the result in its place.
// A second press while sending is ignored.
export function useEnquiryForm(firstProgram = "") {
  const [program, setProgram] = useState(firstProgram);
  const [consent, setConsent] = useState(false);
  const enquiry = useMutation({
    mutationFn: sendEnquiry,
    onMutate: () => showToast("pending", "Sending your enquiry…"),
    onSuccess: (_data, _values, toastId) =>
      showToast("success", "Thank you, we have your enquiry", { id: toastId, description: "We will get back to you soon on WhatsApp or by phone." }),
    onError: (error, _values, toastId) => showToast("error", "Could not send your enquiry", { id: toastId, description: error.message }),
  });

  function submit(event) {
    event.preventDefault();
    if (enquiry.isPending) return;
    if (!consent) {
      showToast("error", "Please tick the consent box", { description: "We need your consent to reply to your enquiry." });
      return;
    }
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    enquiry.mutate(
      { ...fields, program, consent: true },
      {
        onSuccess: () => {
          form.reset();
          setProgram(firstProgram);
          setConsent(false);
        },
      },
    );
  }

  return { program, setProgram, consent, setConsent, pending: enquiry.isPending, submit };
}

"use client";

import { useState, type FormEvent } from "react";
import { submitEnquiryAction } from "@/features/contact/services/enquiryActions";
import { showToast } from "@/utils/showToast";

// The form's fields as plain text (a file input would be dropped; the form has none).
function formFields(form: HTMLFormElement): Record<string, string> {
  const entries = [...new FormData(form).entries()];
  return Object.fromEntries(entries.map(([key, value]) => [key, typeof value === "string" ? value : ""]));
}

// Sends the contact form: consent first, a "Sending…" toast, then the result in its place.
// A second press while sending is ignored.
export function useEnquiryForm(firstProgram = "") {
  const [program, setProgram] = useState(firstProgram);
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (!consent) {
      showToast("error", "Please tick the consent box", { description: "We need your consent to reply to your enquiry." });
      return;
    }
    const form = event.currentTarget;
    setPending(true);
    const id = showToast("pending", "Sending your enquiry…");
    const result = await submitEnquiryAction({ ...formFields(form), program, consent: true }).catch((error: unknown) => {
      console.error("Enquiry request failed", error);
      return null;
    });
    setPending(false);
    if (!result) {
      showToast("error", "Could not send your enquiry", { id, description: "Please check your connection and try again." });
      return;
    }
    if (!result.ok) {
      showToast("error", "Could not send your enquiry", { id, description: result.error });
      return;
    }
    form.reset();
    setProgram(firstProgram);
    setConsent(false);
    showToast("success", "Thank you, we have your enquiry", { id, description: "We will get back to you soon on WhatsApp or by phone." });
  }

  return { program, setProgram, consent, setConsent, pending, submit };
}

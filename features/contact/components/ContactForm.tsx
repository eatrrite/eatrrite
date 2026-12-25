"use client";

import { ConsentCheckbox } from "@/components/shared/ConsentCheckbox";
import { SelectField } from "@/components/shared/form/SelectField";
import { SubmitButton } from "@/components/shared/form/SubmitButton";
import { TextAreaField } from "@/components/shared/form/TextAreaField";
import { TextField } from "@/components/shared/form/TextField";
import type { CmsPage } from "@/features/cms/sources";
import { useEnquiryForm } from "@/features/contact/hooks/useEnquiryForm";
import { toOptions } from "@/utils/toOptions";

type ContactFormProps = {
  copy: Pick<CmsPage<"contact-page">, "enquireTitle" | "enquireText">;
  programs: readonly string[];
};

// The enquiry form. The email is optional and only gets "we have received your enquiry".
export function ContactForm({ copy, programs }: ContactFormProps) {
  const { program, setProgram, consent, setConsent, pending, submit } = useEnquiryForm(programs[0]);

  return (
    <div className="rounded-xl border border-accent/30 bg-beige p-6 md:p-8">
      <p className="m-0 type-eyebrow text-accent-deep">{copy.enquireTitle}</p>
      <p className="mt-2 mb-0 text-sm text-text">{copy.enquireText}</p>
      <form className="mt-6 space-y-4" onSubmit={submit}>
        <TextField id="contact-name" label="Full name" name="name" autoComplete="name" maxLength={80} placeholder="Your name" required />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField id="contact-phone" label="Phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel" maxLength={14} placeholder="10-digit number" required />
          <TextField id="contact-city" label="City" name="city" autoComplete="address-level2" maxLength={60} placeholder="Your city" />
        </div>
        <TextField id="contact-email" label="Email (optional)" name="email" type="email" autoComplete="email" maxLength={120} placeholder="you@example.com" />
        <SelectField id="contact-program" label="Program of interest" options={toOptions(programs)} value={program} onChange={setProgram} />
        <TextAreaField id="contact-message" label="Your message" name="message" maxLength={1000} placeholder="How can we help?" />
        {/* Spam trap: hidden from people, filled in by bots (features/contact/services/enquiryActions.ts). */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <ConsentCheckbox id="contact-consent" checked={consent} onChange={setConsent} purpose="reply to my enquiry" />
        <SubmitButton size="xl" className="w-full sm:w-auto" pending={pending} pendingLabel="Sending…">
          Send enquiry
        </SubmitButton>
      </form>
    </div>
  );
}

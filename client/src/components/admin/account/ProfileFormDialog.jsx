"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { FormDialog } from "@/components/admin/FormDialog";
import { TextAreaField } from "@/components/shared/form/TextAreaField";
import { TextField } from "@/components/shared/form/TextField";
import { updateProfile } from "@/services/admin/profileService";
import { showToast } from "@/utils/shared/showToast";

// Edit the admin's own name, mobile and address. The email is shown but locked: it is the login.
export function ProfileFormDialog({ profile, onClose }) {
  const [name, setName] = useState(profile.name);
  const [mobile, setMobile] = useState(profile.mobile ?? "");
  const [address, setAddress] = useState(profile.address ?? "");
  const queryClient = useQueryClient();

  const saveProfile = useMutation({
    mutationFn: () => updateProfile({ name, mobile, address }),
    onMutate: () => showToast("pending", "Saving your profile…"),
    onSuccess: async (_data, _values, toastId) => {
      await queryClient.invalidateQueries();
      showToast("success", "Profile updated", { id: toastId });
      onClose();
    },
    onError: (error, _values, toastId) => showToast("error", "Profile not saved", { id: toastId, description: error.message }),
  });

  return (
    <FormDialog title="Edit profile" description="Your name and contact details in the admin." submitLabel="Save changes" saving={saveProfile.isPending} onSubmit={() => saveProfile.mutate()} onClose={onClose}>
      <TextField id="profile-name" label="Full name" autoComplete="name" required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} />
      <div>
        <TextField id="profile-email" label="Email" value={profile.email} disabled readOnly />
        <p className="mt-2 mb-0 flex items-start gap-1.5 text-xs text-muted-foreground">
          <Lock className="mt-0.5 size-3 shrink-0" />
          This is your login email, so it cannot be changed here. Ask your developer if it needs to change.
        </p>
      </div>
      <TextField id="profile-mobile" label="Mobile" type="tel" autoComplete="tel" placeholder="+91 98765 43210" maxLength={20} value={mobile} onChange={(event) => setMobile(event.target.value)} />
      <TextAreaField id="profile-address" label="Address" autoComplete="street-address" rows={3} maxLength={200} value={address} onChange={(event) => setAddress(event.target.value)} />
    </FormDialog>
  );
}

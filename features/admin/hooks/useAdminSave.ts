"use client";

import { useState } from "react";
import type { ActionResult } from "@/utils/actionResult";
import { showToast } from "@/utils/showToast";

type SaveMessages = {
  /** While it runs. */
  pending?: string;
  done: string;
  failed: string;
};

// Runs one admin server action with its toasts: "Saving…", then the result. Resolves with the
// saved result, or null when it failed, so a dialog closes only after a real save. The action
// itself reloads the page's data (refresh() in features/admin/services).
export function useAdminSave() {
  const [saving, setSaving] = useState(false);

  async function save<T extends object>(action: () => Promise<ActionResult<T>>, messages: SaveMessages): Promise<T | null> {
    setSaving(true);
    const id = showToast("pending", messages.pending ?? "Saving…");
    try {
      const result = await action();
      if (!result.ok) {
        showToast("error", messages.failed, { id, description: result.error });
        return null;
      }
      showToast("success", messages.done, { id });
      return result;
    } catch (error) {
      console.error(messages.failed, error);
      showToast("error", messages.failed, { id, description: "Check your connection and try again." });
      return null;
    } finally {
      setSaving(false);
    }
  }

  return { saving, save };
}

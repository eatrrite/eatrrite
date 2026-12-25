import { showToast } from "@/utils/showToast";

// Copies text and says so in a toast.
export async function copyText(text: string, successMessage: string) {
  try {
    await navigator.clipboard.writeText(text);
    showToast("success", successMessage);
  } catch (error) {
    console.error("Copy failed", error);
    showToast("error", "Could not copy", { description: "Select the text and copy it by hand." });
  }
}

import { toast } from "sonner";

type ToastType = "success" | "info" | "pending" | "error";
type ToastOptions = {
  description?: string;
  /** Replaces an earlier toast (the "Saving…" one) instead of adding a new one. */
  id?: string | number;
};

// The one way to show a toast, for the public site and the admin. A "pending" toast returns its
// id; pass that id to the result toast so it takes the spinner's place.
export function showToast(type: ToastType, title: string, options: ToastOptions = {}): string | number {
  if (type === "success") return toast.success(title, options);
  if (type === "error") return toast.error(title, options);
  if (type === "info") return toast.info(title, options);
  return toast.loading(title, options);
}

export function hideToast(id: string | number) {
  toast.dismiss(id);
}

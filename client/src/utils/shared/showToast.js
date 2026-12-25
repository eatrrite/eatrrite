import { toast } from "sonner";

// The one way to show a toast, for the public site and the admin. A "pending" toast returns its
// id; pass that id to the result toast so it takes the spinner's place.
export function showToast(type, title, options = {}) {
  if (type === "success") return toast.success(title, options);
  if (type === "error") return toast.error(title, options);
  if (type === "info") return toast.info(title, options);
  return toast.loading(title, options);
}

export function hideToast(id) {
  toast.dismiss(id);
}

import { AdminGuard } from "@/components/admin/AdminGuard";
import { Toaster } from "@/components/ui/sonner";

export default function AdminPanelLayout({ children }) {
  return (
    <>
      <AdminGuard>{children}</AdminGuard>
      <Toaster />
    </>
  );
}

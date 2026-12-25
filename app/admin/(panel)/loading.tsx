import { LoadingState } from "@/components/shared/LoadingState";

// Shown inside the panel while a page loads its data.
export default function AdminPageLoading() {
  return <LoadingState label="Loading…" className="min-h-[60dvh]" />;
}

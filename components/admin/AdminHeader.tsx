"use client";

import { motion } from "framer-motion";
import { AdminHeaderActions } from "@/components/admin/AdminHeaderActions";
import { AdminHeaderBreadcrumbs } from "@/components/admin/AdminHeaderBreadcrumbs";
import { SHELL_HEADER_MOTION } from "@/features/admin/constants/styles";

export function AdminHeader({ onMobileMenuClick }: { onMobileMenuClick: () => void }) {
  return (
    <motion.header
      {...SHELL_HEADER_MOTION}
      className="z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border/70 bg-card/75 px-4 shadow-[0_8px_24px_-18px_rgba(1,78,78,0.35)] backdrop-blur-xl sm:px-6"
    >
      <AdminHeaderBreadcrumbs onMobileMenuClick={onMobileMenuClick} />
      <AdminHeaderActions />
    </motion.header>
  );
}

"use client";

import { motion } from "framer-motion";
import { AdminHeaderBreadcrumbs } from "@/features/admin/components/AdminHeaderBreadcrumbs";
import { AdminUserMenu } from "@/features/admin/components/AdminUserMenu";
import { LinkButton } from "@/components/shared/section/LinkButton";
import { ROUTES } from "@/constants/routes";
import { SHELL_HEADER_MOTION } from "@/features/admin/constants/styles";
import type { Profile } from "@/features/auth/types";

type AdminHeaderProps = { profile: Profile; onMobileMenuClick: () => void };

export function AdminHeader({ profile, onMobileMenuClick }: AdminHeaderProps) {
  return (
    <motion.header
      {...SHELL_HEADER_MOTION}
      className="z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border/70 bg-card/75 px-4 shadow-admin-bar backdrop-blur-xl sm:px-6"
    >
      <AdminHeaderBreadcrumbs onMobileMenuClick={onMobileMenuClick} />
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <AdminUserMenu profile={profile} />
        <LinkButton href={ROUTES.home} className="hidden shrink-0 px-4 sm:inline-flex">
          Back to website
        </LinkButton>
      </div>
    </motion.header>
  );
}

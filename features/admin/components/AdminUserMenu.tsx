"use client";

import { useState, useTransition } from "react";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/features/admin/components/ConfirmDialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ADMIN_ROUTES } from "@/constants/routes";
import { signOutAction } from "@/features/auth/services/authActions";
import type { Profile } from "@/features/auth/types";
import { getInitials } from "@/utils/name";

// The admin's name in the header, with Profile and Log Out.
export function AdminUserMenu({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  // Stays true until the login page has loaded, so the dialog shows "Logging out…".
  const [loggingOut, startLogout] = useTransition();

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`${profile.name} account`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border p-1 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="flex size-7 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">{getInitials(profile.name)}</span>
          <span className="hidden max-w-[7.5rem] truncate text-sm font-medium text-foreground sm:inline">{profile.name}</span>
          <ChevronDown className="hidden size-4 text-muted-foreground sm:block" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-52" sideOffset={8}>
          <DropdownMenuGroup>
            <DropdownMenuLabel className="px-2 py-1.5">
              <p className="text-sm font-medium text-foreground">{profile.name}</p>
              <p className="text-xs font-normal text-muted-foreground">{profile.email}</p>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => router.push(ADMIN_ROUTES.account)}>
            <UserRound />
            Profile
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={() => setConfirming(true)}>
            <LogOut />
            Log Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {confirming ? (
        <ConfirmDialog
          title="Log out?"
          description="You will need to sign in again to open the admin dashboard."
          confirmLabel="Log Out"
          pendingLabel="Logging out…"
          pending={loggingOut}
          onConfirm={() => startLogout(signOutAction)}
          onClose={() => setConfirming(false)}
        />
      ) : null}
    </>
  );
}

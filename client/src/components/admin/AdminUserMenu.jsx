"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ADMIN_ROUTES } from "@/constants/routes/routes";
import { clearSession } from "@/lib/session";
import { logout } from "@/services/auth/authService";
import { getInitials } from "@/utils/shared/name";

// The admin's name in the header, with Profile and Log Out.
export function AdminUserMenu({ profile }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  // The login leaves this browser even when the API cannot be reached. The full page load also
  // drops everything the panel had loaded.
  const signOut = useMutation({
    mutationFn: logout,
    onSettled: () => {
      clearSession();
      window.location.assign(ADMIN_ROUTES.login);
    },
  });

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
          pending={!signOut.isIdle}
          onConfirm={() => signOut.mutate()}
          onClose={() => setConfirming(false)}
        />
      ) : null}
    </>
  );
}

import { AdminUserMenu } from "@/components/admin/AdminUserMenu";
import { LinkButton } from "@/components/shared/section/LinkButton";
import { ROUTES } from "@/constants/routes";

export function AdminHeaderActions() {
  return (
    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
      <AdminUserMenu />
      <LinkButton href={ROUTES.home} className="hidden shrink-0 px-4 sm:inline-flex">
        Back to website
      </LinkButton>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { NavDropdown } from "@/components/layout/header/NavDropdown";
import { NAV_LINKS } from "@/constants/routes/routes";

// The header links with a gold line under the open page. "About" opens a dropdown.
export function DesktopNav() {
  const pathname = usePathname();
  return (
    <ul className="m-0 flex items-center gap-6 p-0">
      {NAV_LINKS.map((link) => {
        const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(`${link.href}/`));
        const className = cn(
          "relative py-2 text-[0.95rem] font-medium transition-colors duration-300 hover:text-primary",
          "after:absolute after:-bottom-0.5 after:left-0 after:h-0.5 after:rounded-full after:bg-accent after:transition-[width] after:duration-300 hover:after:w-full",
          active ? "text-primary after:w-full" : "text-ink after:w-0",
        );
        return (
          <li key={link.href}>
            {link.children ? (
              <NavDropdown label={link.label} links={link.children} className={className} />
            ) : (
              <Link prefetch={false} href={link.href} aria-current={active ? "page" : undefined} className={className}>
                {link.label}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}

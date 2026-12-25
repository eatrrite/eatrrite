"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { cn } from "cn";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { NavLink } from "@/constants/routes";

// A header link that opens a small menu of pages. `className` is the look of the other header links.
export function NavDropdown({ label, links, className }: { label: string; links: NavLink[]; className: string }) {
  const pathname = usePathname();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger openOnHover delay={80} className={cn(className, "group/nav flex items-center gap-1 bg-transparent outline-none")}>
        {label}
        <ChevronDown className="size-3.5 transition-transform duration-300 group-data-popup-open/nav:rotate-180" />
      </DropdownMenuTrigger>
      <DropdownMenuContent sideOffset={10} className="w-52 rounded-xl p-1.5">
        {links.map((link) => (
          <DropdownMenuItem
            key={link.href}
            render={<Link prefetch={false} href={link.href} />}
            className={cn(
              "cursor-pointer rounded-lg px-3 py-2 text-[0.95rem] focus:bg-beige focus:text-primary not-data-[variant=destructive]:focus:**:text-primary",
              pathname === link.href ? "bg-beige text-primary" : "text-ink",
            )}
          >
            {link.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

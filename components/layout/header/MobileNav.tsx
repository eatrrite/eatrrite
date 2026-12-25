"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { NAV_LINKS, type NavLink } from "@/constants/routes";

const ROW = "block rounded-lg px-3 py-2.5 font-medium";

// The links of the open phone menu. A link with pages under it is a plain label with them indented.
export function MobileNav({ onNavigate }: { onNavigate: () => void }) {
  return (
    <ul className="m-0 flex flex-col gap-1 p-0">
      {NAV_LINKS.map((link) => (
        <li key={link.href}>
          {link.children ? (
            <>
              <p className={cn(ROW, "m-0 text-ink")}>{link.label}</p>
              <ul className="m-0 ml-3 flex flex-col gap-1 border-l border-border p-0 pl-2">
                {link.children.map((child) => (
                  <li key={child.href}>
                    <MobileLink link={child} onNavigate={onNavigate} />
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <MobileLink link={link} onNavigate={onNavigate} />
          )}
        </li>
      ))}
    </ul>
  );
}

function MobileLink({ link, onNavigate }: { link: NavLink; onNavigate: () => void }) {
  const active = usePathname() === link.href;
  return (
    <Link
      prefetch={false}
      href={link.href}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      className={cn(ROW, "transition-colors duration-300 hover:bg-beige hover:text-primary", active ? "bg-beige text-primary" : "text-ink")}
    >
      {link.label}
    </Link>
  );
}

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

// "View all" in the corner of a dashboard card.
export function ViewAllLink({ href }: { href: string }) {
  return (
    <Link href={href} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "rounded-full")}>
      View all
    </Link>
  );
}

import Link from "next/link";
import { Button } from "@/components/ui/button";

// The shadcn (reference style) Button rendered as a Next.js link.
export function LinkButton({
  href,
  variant,
  size = "lg",
  className,
  ariaLabel,
  children,
}) {
  return (
    <Button variant={variant} size={size} className={className} nativeButton={false} render={<Link href={href} aria-label={ariaLabel} />}>
      {children}
    </Button>
  );
}

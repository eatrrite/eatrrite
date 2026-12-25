import { HeroMotion } from "@/components/motion/HeroMotion";

// The frame of every admin page. The whole page fades in once; nothing inside it is animated in.
export function AdminPage({ children }) {
  return <HeroMotion className="w-full space-y-6 text-left">{children}</HeroMotion>;
}

import { cn } from "cn";
import { FloatingFood } from "@/components/shared/section/FloatingFood";

// One page section: alternating background,
// bottom border, faint floating images behind the content.
export function PageSection({
  id,
  tone,
  food,
  defer = false,
  className,
  children,
}) {
  return (
    <section
      id={id}
      className={cn(
        // Keep overflow visible so sticky children (e.g. program rail) can pin.
        // FloatingFood clips itself in its own absolute layer.
        "relative border-b border-border py-20",
        tone === "white" ? "bg-white" : "bg-beige",
        defer && "defer-section",
        className
      )}
    >
      <FloatingFood items={food} />
      <div className="er-container relative z-10">{children}</div>
    </section>
  );
}

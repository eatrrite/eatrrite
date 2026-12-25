import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/shared/JsonLd";
import { breadcrumbData, type Crumb } from "@/utils/structuredData";

// The photo band at the top of every inner page, with the gold rule under the title.
// `path` adds BreadcrumbList data for Google; `parent` is the level between Home and this page.
export function PageBanner({ title, crumb, path, parent }: { title: string; crumb?: string; path: string; parent?: Crumb }) {
  return (
    <section className="relative overflow-hidden py-20 text-center text-white">
      <JsonLd data={breadcrumbData([...(parent ? [parent] : []), { name: title, path }])} />
      <Image
        src="/images/hero/healthy-plate.jpg"
        alt="A balanced plate of Indian food"
        fill
        priority
        fetchPriority="high"
        sizes="100vw"
        className="object-cover"
      />
      <div aria-hidden className="absolute inset-0 bg-primary/80" />
      <div className="er-container relative z-2">
        <div className="reveal-rise">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex justify-center gap-2 text-[13px] tracking-[0.12em] text-white/75 uppercase"
          >
            <Link href="/" className="hover:text-accent">Home</Link>
            <span aria-hidden>/</span>
            <span>{crumb ?? title}</span>
          </nav>
        </div>
        <div className="reveal-rise [animation-delay:0.1s]">
          <h1 className="type-banner mb-3 text-white">{title}</h1>
          {/* The gold rule every section heading has. */}
          <span aria-hidden className="mx-auto block h-[3px] w-14 rounded-full bg-accent" />
        </div>
      </div>
    </section>
  );
}

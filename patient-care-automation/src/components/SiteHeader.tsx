import Link from "next/link";
import { BrandPulseMark } from "@/components/MedicalSvgs";

interface SiteHeaderProps {
  active?:
    | "home"
    | "demos"
    | "live-call"
    | "central"
    | "hospital"
    | "keypad"
    | "sanjeevani";
}

const NAV_ITEMS = [
  { key: "home", href: "/", label: "Overview" },
  { key: "demos", href: "/demos", label: "Calls Demo" },
  { key: "live-call", href: "/live-call", label: "Live Call" },
  { key: "central", href: "/central", label: "Operations" },
] as const;

export function SiteHeader({ active = "home" }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full px-4 sm:px-6 pt-3 pb-2 pointer-events-none">
      <div className="pointer-events-auto max-w-[1280px] mx-auto bg-white/92 backdrop-blur-xl border border-[var(--hairline)] rounded-full px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4 shadow-[0_12px_32px_-20px_rgba(6,63,70,0.28)]">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-[1.0625rem] font-semibold tracking-[-0.03em] text-[var(--ink)] whitespace-nowrap"
        >
          <BrandPulseMark className="h-7 w-7 shrink-0" />
          <span>arogyavani</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-1 sm:gap-1.5 text-[0.9rem]"
        >
          {NAV_ITEMS.map((item) => {
            const isCurrent = active === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isCurrent ? "page" : undefined}
                className={`px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all duration-200 ${
                  isCurrent
                    ? "bg-[var(--ink)] text-white font-semibold shadow-sm"
                    : "text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-tint)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

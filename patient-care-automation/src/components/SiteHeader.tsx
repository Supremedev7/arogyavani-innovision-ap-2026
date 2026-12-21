import Link from "next/link";
import { BrandPulseMark } from "@/components/MedicalSvgs";

interface SiteHeaderProps {
  active?:
    | "home"
    | "hospital"
    | "demos"
    | "live-call"
    | "keypad"
    | "central"
    | "sanjeevani";
}

const NAV_ITEMS = [
  { key: "home", href: "/", label: "Overview" },
  { key: "demos", href: "/demos", label: "Calls Demo" },
  { key: "hospital", href: "/hospital", label: "CareX Intake" },
  { key: "live-call", href: "/live-call", label: "Live Call" },
  { key: "keypad", href: "/keypad", label: "Voice Line" },
  { key: "central", href: "/central", label: "Operations" },
  { key: "sanjeevani", href: "/sanjeevani", label: "Sanjeevani" },
] as const;

export function SiteHeader({ active = "home" }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full px-4 sm:px-6 pt-3 pb-2 pointer-events-none">
      <div className="pointer-events-auto max-w-[1320px] mx-auto bg-white/95 backdrop-blur-md border border-[var(--hairline)] rounded-full px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4 shadow-[0_14px_38px_-24px_rgba(6,63,70,0.3)]">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-[1.0625rem] font-semibold tracking-[-0.025em] text-[var(--ink)] whitespace-nowrap"
        >
          <BrandPulseMark className="h-7 w-7 shrink-0" />
          <span>arogyavani</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex flex-wrap items-center gap-x-1 gap-y-1.5 sm:gap-x-1.5 text-[0.9rem]"
        >
          {NAV_ITEMS.map((item) => {
            const isCurrent = active === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isCurrent ? "page" : undefined}
                className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-colors duration-200 ${
                  isCurrent
                    ? "bg-[var(--surface-tint)] text-[var(--ink)] font-semibold"
                    : "text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--bg)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/hospital"
          className="hidden sm:inline-flex ui-btn ui-btn-primary min-h-[2.35rem] px-4 text-[0.875rem]"
        >
          Start demo
        </Link>
      </div>
    </header>
  );
}

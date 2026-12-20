"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  mode?: "reveal" | "shutter";
  delayMs?: number;
}

export function Reveal({
  children,
  className = "",
  mode = "reveal",
  delayMs = 0,
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      node.classList.add("is-in");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            node.classList.add("is-in");
            observer.unobserve(node);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );

    observer.observe(node);
    // Safety fallback so nothing ever stays stuck invisible on tall/edge viewports
    const fallback = window.setTimeout(() => {
      node.classList.add("is-in");
    }, 1100);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, []);

  const dataAttr =
    mode === "shutter" ? { "data-shutter": "" } : { "data-reveal": "" };

  return (
    <div
      ref={ref}
      {...dataAttr}
      className={className}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}

/**
 * Shared page layout: centered wrapper + gradient section.
 * Use for dashboard, recipes list, recipe detail, profile, upload/edit recipe, etc.
 * Variants: "wide" (max-w-5xl) for list/detail, "narrow" (max-w-2xl) for forms.
 */

import type { ReactNode } from "react";

const sectionBase =
  "flex w-full flex-col rounded-3xl bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50/50 px-6 py-8 shadow-sm sm:px-10 sm:py-10";

const sectionWide = "max-w-5xl gap-10 min-h-[calc(100vh-8rem)]";
const sectionNarrow = "max-w-2xl gap-8";

export interface PageSectionProps {
  children: ReactNode;
  variant?: "wide" | "narrow";
  className?: string;
}

export function PageSection({
  children,
  variant = "wide",
  className = "",
}: PageSectionProps) {
  const sectionClass =
    variant === "narrow"
      ? `${sectionBase} ${sectionNarrow}`
      : `${sectionBase} ${sectionWide}`;

  return (
    <div className="flex flex-col items-center w-full">
      <section className={`${sectionClass} ${className}`.trim()}>
        {children}
      </section>
    </div>
  );
}

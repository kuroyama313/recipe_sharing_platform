/**
 * Shared card for forms, instructions, ingredients, and other content blocks.
 * Matches the style used on profile, upload-recipe, edit-recipe, and recipe detail.
 */

import type { ReactNode } from "react";

const base =
  "rounded-2xl border border-border bg-card/70 shadow-sm";

const paddingDefault = "p-4";
const paddingForm = "p-4 sm:p-6";

export interface ContentCardProps {
  children: ReactNode;
  /** "default" for compact (e.g. instructions/ingredients), "form" for forms with more padding */
  padding?: "default" | "form";
  className?: string;
}

export function ContentCard({
  children,
  padding = "default",
  className = "",
}: ContentCardProps) {
  const paddingClass = padding === "form" ? paddingForm : paddingDefault;
  return (
    <div className={`${base} ${paddingClass} ${className}`.trim()}>
      {children}
    </div>
  );
}

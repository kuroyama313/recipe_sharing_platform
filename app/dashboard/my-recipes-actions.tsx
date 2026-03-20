"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function MyRecipesActions() {
  const pathname = usePathname();

  const linkClass = (href: string) =>
    `inline-flex items-center justify-center rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm ${
      pathname === href
        ? "bg-primary text-primary-foreground"
        : "border border-slate-500 bg-white text-slate-900 hover:bg-slate-200 hover:border-slate-600"
    }`;

  return (
    <div className="flex items-center gap-2">
      <Link href="/upload-recipe" className={linkClass("/upload-recipe")}>
        Upload recipe
      </Link>
      <Link href="/my-recipes" className={linkClass("/my-recipes")}>
        View all
      </Link>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ChefHat, Heart, PlusCircle, Search } from "lucide-react";

import { useState } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/recipes", label: "Recipes" },
  { href: "/upload-recipe", label: "Upload" },
  { href: "/saved", label: "Saved" },
];

export function Navbar() {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-20 border-b border-border bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold"
        >
          <ChefHat className="h-6 w-6 text-primary" />
          <span className="hidden sm:inline">Recipe Share</span>
        </Link>

        <div className="hidden items-center gap-6 text-sm font-medium sm:flex">
          {links.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/search"
            className="flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:bg-muted"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search recipes</span>
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Log in
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsMobileOpen((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs font-medium text-foreground sm:hidden"
        >
          <PlusCircle className="h-4 w-4" />
          Menu
        </button>
      </nav>

      {isMobileOpen ? (
        <div className="border-t border-border bg-background px-4 pb-4 pt-2 sm:hidden">
          <div className="flex flex-col gap-2 text-sm">
            {links.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileOpen(false)}
                  className={
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/search"
              onClick={() => setIsMobileOpen(false)}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
            >
              <Search className="h-4 w-4" />
              Search
            </Link>
            <Link
              href="/saved"
              onClick={() => setIsMobileOpen(false)}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
            >
              <Heart className="h-4 w-4" />
              Saved
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}


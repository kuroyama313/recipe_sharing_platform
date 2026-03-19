"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, ChefHat, Heart, LayoutDashboard, LogOut, PlusCircle, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    const setSession = async () => {
      const { data } = await supabase.auth.getSession();
      setIsSignedIn(!!data.session);
    };
    void setSession();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void setSession();
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setIsMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  return (
    <header className="fixed inset-x-0 top-0 z-20 border-b border-border bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href={isSignedIn ? "/dashboard" : "/"}
          className="flex items-center gap-2 text-sm font-semibold"
        >
          <ChefHat className="h-6 w-6 text-primary" />
          <span className="hidden sm:inline">Recipe Share</span>
        </Link>

        <div className="hidden items-center gap-3 text-xs font-medium sm:flex">
          {isSignedIn ? (
            <>
              <Link
                href="/recipes"
                className="inline-flex items-center justify-center rounded-full border border-slate-500 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
              >
                <Search className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Search</span>
              </Link>
              <Link
                href="/upload-recipe"
                className="inline-flex items-center justify-center rounded-full border border-slate-500 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
              >
                Add recipe
              </Link>
              <Link
                href="/dashboard"
                className={`inline-flex items-center gap-1.5 justify-center rounded-full px-3 py-1.5 ${
                  pathname === "/dashboard"
                    ? "bg-primary text-primary-foreground"
                    : "border border-slate-500 bg-white text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </Link>
              <Link
                href="/favorites"
                className={`inline-flex items-center gap-1.5 justify-center rounded-full px-3 py-1.5 ${
                  pathname === "/favorites"
                    ? "bg-primary text-primary-foreground"
                    : "border border-slate-500 bg-white text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
                }`}
              >
                <Heart className="h-3.5 w-3.5" />
                Favorites
              </Link>
              <Link
                href="/profile"
                className="inline-flex items-center justify-center rounded-full border border-slate-500 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
              >
                Profile
              </Link>
            </>
          ) : null}
          {isSignedIn ? (
            <>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-full border border-slate-500 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
              >
                <LogOut className="h-3.5 w-3.5" />
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Log in
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full border border-slate-500 bg-white px-4 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsMobileOpen((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-full border border-slate-500 bg-white px-3 py-1 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600 sm:hidden"
        >
          <PlusCircle className="h-4 w-4" />
          Menu
        </button>
      </nav>

      {isMobileOpen ? (
        <div className="border-t border-border bg-background px-4 pb-4 pt-2 sm:hidden">
          <div className="flex flex-col gap-2 text-sm">
            {isSignedIn ? (
              <>
                <Link
                  href="/recipes"
                  onClick={() => setIsMobileOpen(false)}
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  <Search className="h-4 w-4" />
                  Search
                </Link>
                <Link
                  href="/upload-recipe"
                  onClick={() => setIsMobileOpen(false)}
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  Add recipe
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => setIsMobileOpen(false)}
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <Link
                  href="/favorites"
                  onClick={() => setIsMobileOpen(false)}
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  <Heart className="h-4 w-4" />
                  Favorites
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setIsMobileOpen(false)}
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-left text-muted-foreground hover:text-foreground"
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setIsMobileOpen(false)}
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  <BookOpen className="h-4 w-4" />
                  Log in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setIsMobileOpen(false)}
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}


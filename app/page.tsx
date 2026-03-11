import Link from "next/link";
import { ArrowRight, Flame, Timer } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { RecipeGrid } from "@/components/recipes/recipe-grid";

export const revalidate = 60;

export default async function Home() {
  const supabase = await createSupabaseServerClient();

  const [{ data: trending }, { data: latest }] = await Promise.all([
    supabase
      .from("recipes")
      .select("id, title, description, category, cooking_time, difficulty")
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("recipes")
      .select("id, title, description, category, cooking_time, difficulty")
      .order("created_at", { ascending: false })
      .limit(12),
  ]);

  return (
    <div className="space-y-10">
      <section className="flex flex-col gap-6 rounded-3xl bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50 px-6 py-8 shadow-sm sm:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
              <Flame className="h-4 w-4" />
              Community-driven recipe discovery
            </p>
            <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              Share your favorite recipes.
              <br />
              Discover new ones every day.
            </h1>
            <p className="max-w-xl text-sm text-muted-foreground">
              Upload your recipes, explore dishes from home cooks around the
              world, and save your favorites into a personal cookbook.
            </p>
          </div>
          <div className="flex flex-col gap-3 text-sm">
            <div className="flex items-center gap-2 rounded-2xl bg-white/70 px-4 py-3 shadow-sm">
              <Timer className="h-4 w-4 text-primary" />
              <span className="font-medium">Cook faster, eat better.</span>
            </div>
            <Link
              href="/upload-recipe"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              Share a recipe
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/recipes"
              className="text-xs font-medium text-foreground underline-offset-4 hover:underline"
            >
              Or browse all recipes
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Trending recipes</h2>
          <Link
            href="/recipes?sort=trending"
            className="text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            View all
          </Link>
        </div>
        <RecipeGrid recipes={trending ?? []} />
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Latest recipes</h2>
          <Link
            href="/recipes?sort=new"
            className="text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            View all
          </Link>
        </div>
        <RecipeGrid recipes={latest ?? []} />
      </section>
    </div>
  );
}


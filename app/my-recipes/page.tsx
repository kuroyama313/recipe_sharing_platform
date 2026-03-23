import Link from "next/link";
import { redirect } from "next/navigation";
import { Search } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { RecipeGrid } from "@/components/recipes/recipe-grid";
import { PageSection } from "@/components/layout/page-section";
import { ContentCard } from "@/components/layout/content-card";

const RECIPE_SELECT =
  "id, title, description, ingredients, category, cooking_time, difficulty, deleted_at";

interface MyRecipesPageProps {
  searchParams: Promise<{ q?: string }>;
}

async function MyRecipesContent({ q }: { q?: string }) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirectTo=/my-recipes");
  }

  // Only show recipes that are not deleted OR are within the 72-hour grace window
  // eslint-disable-next-line react-hooks/purity -- Date.now() is intentional in a server component; it runs once per request
  const cutoff = new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString();

  // Ownership + deletion-window are the only DB filters.
  // Search is applied in JS to avoid chaining two .or() calls,
  // which can collapse into a single flat OR and bypass the user_id constraint.
  const { data: allRecipes } = await supabase
    .from("recipes")
    .select(RECIPE_SELECT)
    .eq("user_id", session.user.id)
    .or(`deleted_at.is.null,deleted_at.gt.${cutoff}`)
    .order("created_at", { ascending: false });

  let recipes = allRecipes ?? [];

  if (q?.trim()) {
    const term = q.trim().toLowerCase();
    recipes = recipes.filter(
      (r) =>
        r.title?.toLowerCase().includes(term) ||
        r.description?.toLowerCase().includes(term) ||
        r.ingredients?.toLowerCase().includes(term) ||
        r.category?.toLowerCase().includes(term),
    );
  }

  return <RecipeGrid recipes={recipes} />;
}

export default async function MyRecipesPage(props: MyRecipesPageProps) {
  const searchParams = await props.searchParams;
  const q = searchParams.q ?? "";

  const supabase = await createSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirectTo=/my-recipes");
  }

  return (
    <PageSection variant="wide">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl font-semibold tracking-tight text-slate-950">
            My recipes
          </h1>
          <Link
            href="/upload-recipe"
            className="inline-flex w-fit items-center justify-center rounded-full border border-slate-500 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
          >
            Upload recipe
          </Link>
        </div>

        <ContentCard padding="default" className="space-y-4">
          <form
            method="get"
            action="/my-recipes"
            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3"
          >
            <label htmlFor="my-recipes-q" className="sr-only">
              Search my recipes
            </label>
            <input
              id="my-recipes-q"
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search by title, description, ingredients, category..."
              className="min-w-0 flex-1 rounded-lg border border-slate-500 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none ring-offset-background placeholder:text-slate-500 focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
              aria-label="Search my recipes"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
              >
                <Search className="h-3.5 w-3.5" />
                Search
              </button>
              {q ? (
                <Link
                  href="/my-recipes"
                  className="inline-flex items-center justify-center rounded-full border border-slate-500 bg-white px-3 py-2 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
                  title="Clear search"
                >
                  Clear
                </Link>
              ) : null}
            </div>
          </form>
        </ContentCard>

        <MyRecipesContent q={q} />
      </div>
    </PageSection>
  );
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { Search } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { RecipeGrid } from "@/components/recipes/recipe-grid";
import { PageSection } from "@/components/layout/page-section";
import { ContentCard } from "@/components/layout/content-card";

const RECIPE_SELECT =
  "id, title, description, category, cooking_time, difficulty";

interface FavoritesPageProps {
  searchParams: Promise<{ q?: string }>;
}

async function FavoritesContent({
  userId,
  q,
}: {
  userId: string;
  q?: string;
}) {
  const supabase = await createSupabaseServerClient();

  // Fetch liked recipe IDs ordered by most recently liked
  const { data: likes } = await supabase
    .from("recipe_likes")
    .select("recipe_id")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  const recipeIds = (likes ?? []).map((l) => l.recipe_id);

  if (recipeIds.length === 0) {
    return (
      <p className="text-sm text-slate-800">
        You haven't liked any recipes yet. Browse{" "}
        <Link
          href="/recipes"
          className="font-medium text-slate-950 underline underline-offset-4"
        >
          community recipes
        </Link>{" "}
        to get started.
      </p>
    );
  }

  let query = supabase
    .from("recipes")
    .select(RECIPE_SELECT)
    .in("id", recipeIds)
    .is("deleted_at", null);

  if (q?.trim()) {
    const term = q.trim().replace(/%/g, "\\%");
    query = query.or(
      `title.ilike.%${term}%,description.ilike.%${term}%,ingredients.ilike.%${term}%,category.ilike.%${term}%`,
    );
  }

  const { data: recipes } = await query;

  // Preserve "most recently liked" order
  const recipeMap = new Map((recipes ?? []).map((r) => [r.id, r]));
  const ordered = recipeIds
    .map((id) => recipeMap.get(id))
    .filter((r): r is NonNullable<typeof r> => r != null);

  return <RecipeGrid recipes={ordered} />;
}

export default async function FavoritesPage(props: FavoritesPageProps) {
  const searchParams = await props.searchParams;
  const q = searchParams.q ?? "";

  const supabase = await createSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirectTo=/favorites");
  }

  return (
    <PageSection variant="wide">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl font-semibold tracking-tight text-slate-950">
            Favorites
          </h1>
          <Link
            href="/recipes"
            className="inline-flex w-fit items-center justify-center rounded-full border border-slate-500 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
          >
            Browse recipes
          </Link>
        </div>

        <ContentCard padding="default">
          <form
            method="get"
            action="/favorites"
            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3"
          >
            <label htmlFor="favorites-q" className="sr-only">
              Search favorites
            </label>
            <input
              id="favorites-q"
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search your liked recipes..."
              className="min-w-0 flex-1 rounded-lg border border-slate-500 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none ring-offset-background placeholder:text-slate-500 focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
              aria-label="Search favorites"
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
                  href="/favorites"
                  className="inline-flex items-center justify-center rounded-full border border-slate-500 bg-white px-3 py-2 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
                  title="Clear search"
                >
                  Clear
                </Link>
              ) : null}
            </div>
          </form>
        </ContentCard>

        <FavoritesContent userId={session.user.id} q={q} />
      </div>
    </PageSection>
  );
}

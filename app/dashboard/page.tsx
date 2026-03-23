import { redirect } from "next/navigation";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { RecipeGrid } from "@/components/recipes/recipe-grid";
import { PageSection } from "@/components/layout/page-section";
import { MyRecipesActions } from "./my-recipes-actions";

const COMMUNITY_SELECT =
  "id, title, description, category, cooking_time, difficulty, deleted_at";

const MY_RECIPES_SELECT =
  "id, title, description, category, cooking_time, difficulty, deleted_at";

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirectTo=/dashboard");
  }

  // Grace-period cutoff: recipes deleted more than 72h ago are treated as gone
  // eslint-disable-next-line react-hooks/purity -- Date.now() is intentional in a server component; it runs once per request
  const cutoff = new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString();

  // Step 1: get the top 6 recipe IDs ranked by total like count
  const { data: topLiked } = await supabase
    .from("recipe_like_counts")
    .select("recipe_id, like_count")
    .order("like_count", { ascending: false })
    .limit(6);

  const popularIds = (topLiked ?? []).map((r) => r.recipe_id);

  // Step 2: fetch all three grids in parallel
  const [
    { data: popularRecipes },
    { data: newRecipes },
    { data: userSubmitted },
  ] = await Promise.all([
    // Most popular — only runs if there are any likes
    popularIds.length > 0
      ? supabase
          .from("recipes")
          .select(COMMUNITY_SELECT)
          .in("id", popularIds)
          .is("deleted_at", null)
      : Promise.resolve({ data: [] }),
    // New recipes — sorted by recency
    supabase
      .from("recipes")
      .select(COMMUNITY_SELECT)
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(6),
    // My recipes — includes pending-deletion cards
    supabase
      .from("recipes")
      .select(MY_RECIPES_SELECT)
      .eq("user_id", session.user.id)
      .or(`deleted_at.is.null,deleted_at.gt.${cutoff}`)
      .order("created_at", { ascending: false }),
  ]);

  // Preserve "most liked first" order from recipe_like_counts
  const popularMap = new Map((popularRecipes ?? []).map((r) => [r.id, r]));
  const mostPopular = popularIds
    .map((id) => popularMap.get(id))
    .filter((r): r is NonNullable<typeof r> => r != null);

  return (
    <PageSection variant="wide">
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight text-slate-950">
            Most popular
          </h2>
          <Link
            href="/recipes"
            className="inline-flex items-center justify-center rounded-full border border-slate-500 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
          >
            View all
          </Link>
        </div>
        <RecipeGrid recipes={mostPopular} />
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight text-slate-950">
            New recipes
          </h2>
          <Link
            href="/recipes?sort=new"
            className="inline-flex items-center justify-center rounded-full border border-slate-500 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
          >
            View all
          </Link>
        </div>
        <RecipeGrid recipes={newRecipes ?? []} />
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight text-slate-950">
            My recipes
          </h2>
          <MyRecipesActions />
        </div>
        <RecipeGrid recipes={userSubmitted ?? []} />
      </section>
    </PageSection>
  );
}

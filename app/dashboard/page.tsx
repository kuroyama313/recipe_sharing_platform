import { redirect } from "next/navigation";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { RecipeGrid } from "@/components/recipes/recipe-grid";
import { PageSection } from "@/components/layout/page-section";

const COMMUNITY_SELECT =
  "id, title, description, category, cooking_time, difficulty";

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
  const cutoff = new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString();

  const [
    { data: mostPopular },
    { data: trending },
    { data: userSubmitted },
  ] = await Promise.all([
    supabase
      .from("recipes")
      .select(COMMUNITY_SELECT)
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("recipes")
      .select(COMMUNITY_SELECT)
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("recipes")
      .select(MY_RECIPES_SELECT)
      .eq("user_id", session.user.id)
      // Include: not deleted OR deleted within the 72-hour grace window
      .or(`deleted_at.is.null,deleted_at.gt.${cutoff}`)
      .order("created_at", { ascending: false }),
  ]);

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
        <RecipeGrid recipes={mostPopular ?? []} />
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
        <RecipeGrid recipes={trending ?? []} />
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight text-slate-950">
            My recipes
          </h2>
          <div className="flex items-center gap-2">
            <Link
              href="/my-recipes"
              className="inline-flex items-center justify-center rounded-full border border-slate-500 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
            >
              View all
            </Link>
            <Link
              href="/upload-recipe"
              className="inline-flex items-center justify-center rounded-full border border-slate-500 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
            >
              Upload recipe
            </Link>
          </div>
        </div>
        <RecipeGrid recipes={userSubmitted ?? []} />
      </section>
    </PageSection>
  );
}

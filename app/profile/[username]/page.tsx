import Link from "next/link";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { RecipeGrid } from "@/components/recipes/recipe-grid";
import { PageSection } from "@/components/layout/page-section";

interface ProfilePageProps {
  params: Promise<{ username: string }>;
}

export default async function ProfilePage(props: ProfilePageProps) {
  const params = await props.params;
  const supabase = await createSupabaseServerClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, user_name, full_name, created_at")
    .eq("user_name", params.username)
    .maybeSingle();

  if (!profile) {
    notFound();
  }

  const { data: recipes } = await supabase
    .from("recipes")
    .select(
      "id, title, description, category, cooking_time, difficulty, created_at",
    )
    .eq("user_id", profile.id)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  return (
    <PageSection variant="wide" className="gap-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
              {profile.full_name ?? profile.user_name}
            </h1>
            <p className="text-sm text-slate-700">@{profile.user_name}</p>
          </div>
          <Link
            href="/dashboard"
            className="text-xs font-medium text-slate-800 underline-offset-4 hover:underline"
          >
            Back to dashboard
          </Link>
        </div>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight text-slate-950">
              Recipes by {profile.user_name}
            </h2>
            <p className="text-xs text-slate-700">
              {recipes?.length ?? 0} recipe
              {recipes && recipes.length === 1 ? "" : "s"}
            </p>
          </div>
          <RecipeGrid recipes={recipes ?? []} />
        </section>
    </PageSection>
  );
}


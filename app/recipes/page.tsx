import { createSupabaseServerClient } from "@/lib/supabase/server";
import { RecipeGrid } from "@/components/recipes/recipe-grid";
import { Suspense } from "react";
import { SkeletonRecipeGrid } from "@/components/recipes/skeleton-recipe-grid";

interface RecipesPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    sort?: string;
  }>;
}

async function RecipesContent({
  searchParams,
}: {
  searchParams: RecipesPageProps["searchParams"];
}) {
  const { q, category, sort } = await searchParams;

  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("recipes")
    .select("id, title, description, category, cooking_time, difficulty")
    .order("created_at", { ascending: false });

  if (q) {
    query = query.or(
      `title.ilike.%${q}%,description.ilike.%${q}%,ingredients.ilike.%${q}%,category.ilike.%${q}%`,
    );
  }

  if (category) {
    query = query.eq("category", category);
  }

  if (sort === "trending") {
    query = supabase
      .from("recipes")
      .select("id, title, description, category, cooking_time, difficulty")
      .order("created_at", { ascending: false });
  }

  const { data: recipes } = await query;

  return <RecipeGrid recipes={recipes ?? []} />;
}

export default async function RecipesPage(props: RecipesPageProps) {
  const searchParams = props.searchParams;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold tracking-tight">
          Community recipes
        </h1>
        <p className="text-xs text-muted-foreground">
          Browse recipes from home cooks around the world.
        </p>
      </div>

      <Suspense fallback={<SkeletonRecipeGrid />}>
        <RecipesContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}


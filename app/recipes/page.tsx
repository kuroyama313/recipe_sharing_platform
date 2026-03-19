import { createSupabaseServerClient } from "@/lib/supabase/server";
import { RecipeGrid } from "@/components/recipes/recipe-grid";
import { RecipesSearchForm } from "@/components/recipes/recipes-search-form";
import { Suspense } from "react";
import { SkeletonRecipeGrid } from "@/components/recipes/skeleton-recipe-grid";
import { PageSection } from "@/components/layout/page-section";

const RECIPE_SELECT =
  "id, title, description, category, cooking_time, difficulty";

interface RecipesPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    sort?: string;
    difficulty?: string;
  }>;
}

async function getCategories(): Promise<string[]> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("recipes")
    .select("category")
    .not("category", "is", null)
    .is("deleted_at", null);
  const set = new Set<string>();
  data?.forEach((row) => {
    if (row.category && typeof row.category === "string") {
      row.category
        .split(",")
        .map((c: string) => c.trim())
        .filter(Boolean)
        .forEach((c: string) => set.add(c));
    }
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

async function RecipesContent({
  searchParams,
}: {
  searchParams: RecipesPageProps["searchParams"];
}) {
  const { q, category, sort, difficulty } = await searchParams;

  const supabase = await createSupabaseServerClient();

  const orderNewest = { ascending: false };
  const orderOldest = { ascending: true };

  let query = supabase
    .from("recipes")
    .select(RECIPE_SELECT)
    .is("deleted_at", null)
    .order("created_at", sort === "oldest" ? orderOldest : orderNewest);

  if (q?.trim()) {
    const term = q.trim().replace(/%/g, "\\%");
    query = query.or(
      `title.ilike.%${term}%,description.ilike.%${term}%,ingredients.ilike.%${term}%,category.ilike.%${term}%`,
    );
  }

  if (category?.trim()) {
    const cat = category.trim().replace(/%/g, "\\%");
    // Match the category anywhere in the comma-separated string
    query = query.ilike("category", `%${cat}%`);
  }

  if (difficulty?.trim() && ["easy", "medium", "hard", "expert"].includes(difficulty.trim())) {
    query = query.eq("difficulty", difficulty.trim());
  }

  const { data: recipes } = await query;

  return <RecipeGrid recipes={recipes ?? []} />;
}

export default async function RecipesPage(props: RecipesPageProps) {
  const searchParamsPromise = props.searchParams;
  const searchParams = await searchParamsPromise;
  const { q = "", category = "", sort = "", difficulty = "" } = searchParams;
  const categories = await getCategories();

  return (
    <PageSection variant="wide">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-slate-950">
          Community recipes
        </h1>
        <p className="text-xs text-slate-700">
          Browse recipes from home cooks around the world.
        </p>
      </div>

      <RecipesSearchForm
        q={q}
        category={category}
        sort={sort}
        difficulty={difficulty}
        categories={categories}
      />

      <Suspense fallback={<SkeletonRecipeGrid />}>
        <RecipesContent searchParams={searchParamsPromise} />
      </Suspense>
    </PageSection>
  );
}


import Link from "next/link";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Clock, User } from "lucide-react";
import { Markdown } from "@/components/shared/markdown";

interface RecipePageProps {
  params: Promise<{ id: string }>;
}

function parseIngredientsText(ingredients: string): string[] {
  if (!ingredients.trim()) return [];
  return ingredients
    .split(/\n+/)
    .map((line) => line.replace(/^[\s\-*•]+/, "").trim())
    .filter(Boolean);
}

export default async function RecipePage(props: RecipePageProps) {
  const params = await props.params;
  const supabase = await createSupabaseServerClient();

  const { data: recipe } = await supabase
    .from("recipes")
    .select(
      "id, title, description, ingredients, instructions, cooking_time, difficulty, category, user_id, created_at",
    )
    .eq("id", params.id)
    .single();

  if (!recipe) {
    notFound();
  }

  const { data: authorProfile } = await supabase
    .from("profiles")
    .select("user_name, full_name")
    .eq("id", recipe.user_id)
    .maybeSingle();

  const {
    data: { session },
  } = await supabase.auth.getSession();
  const isAuthor = session?.user?.id === recipe.user_id;
  const ingredientList = parseIngredientsText(recipe.ingredients ?? "");

  return (
    <article className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            {recipe.title}
          </h1>
          {recipe.description ? (
            <p className="max-w-2xl text-sm text-muted-foreground">
              {recipe.description}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            {authorProfile ? (
              <Link
                href={`/profile/${authorProfile.user_name}`}
                className="inline-flex items-center gap-2 hover:text-foreground"
              >
                <User className="h-4 w-4" />
                <span>{authorProfile.full_name ?? authorProfile.user_name}</span>
              </Link>
            ) : null}
            {recipe.cooking_time != null ? (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {recipe.cooking_time} min
              </span>
            ) : null}
            {recipe.difficulty ? (
              <span className="rounded-full bg-muted px-2 py-0.5 capitalize">
                {recipe.difficulty}
              </span>
            ) : null}
            {recipe.category ? (
              <span className="rounded-full bg-muted px-2 py-0.5">
                {recipe.category}
              </span>
            ) : null}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {session ? null : (
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground hover:bg-muted"
            >
              Log in
            </Link>
          )}
          {isAuthor ? (
            <Link
              href={`/edit-recipe/${recipe.id}`}
              className="rounded-full border border-border px-3 py-1 text-xs font-medium hover:bg-muted"
            >
              Edit recipe
            </Link>
          ) : null}
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)]">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Instructions
          </h2>
          <div className="prose prose-sm max-w-none dark:prose-invert">
            <Markdown markdown={recipe.instructions ?? ""} />
          </div>
        </section>

        <section className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Ingredients
          </h2>
          <ul className="list-disc space-y-1 pl-4 text-sm">
            {ingredientList.length > 0
              ? ingredientList.map((item) => (
                  <li key={item}>{item}</li>
                ))
              : (
                  <li className="text-muted-foreground">
                    {recipe.ingredients || "No ingredients listed."}
                  </li>
                )}
          </ul>
        </section>
      </div>
    </article>
  );
}

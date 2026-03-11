import Link from "next/link";
import { Clock, ChefHat } from "lucide-react";

interface RecipeGridProps {
  recipes:
    | {
        id: string;
        title: string;
        description: string | null;
        category: string | null;
        cooking_time: number | null;
        difficulty: string | null;
      }[];
}

export function RecipeGrid({ recipes }: RecipeGridProps) {
  if (!recipes?.length) {
    return (
      <p className="text-sm text-muted-foreground">
        No recipes yet. Be the first to{" "}
        <Link href="/upload-recipe" className="underline underline-offset-4">
          share one
        </Link>
        .
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {recipes.map((recipe) => (
        <Link
          key={recipe.id}
          href={`/recipes/${recipe.id}`}
          className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex h-32 w-full items-center justify-center bg-muted">
            <ChefHat className="h-10 w-10 text-muted-foreground/50" />
          </div>
          <div className="flex flex-1 flex-col gap-2 px-3 pb-3 pt-2">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
              {recipe.title}
            </h3>
            {recipe.description ? (
              <p className="line-clamp-2 text-xs text-muted-foreground">
                {recipe.description}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
              {recipe.category ? (
                <span className="rounded-full bg-muted px-2 py-0.5">
                  {recipe.category}
                </span>
              ) : null}
              {recipe.cooking_time != null ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5">
                  <Clock className="h-3 w-3" />
                  {recipe.cooking_time} min
                </span>
              ) : null}
              {recipe.difficulty ? (
                <span className="rounded-full bg-muted px-2 py-0.5 capitalize">
                  {recipe.difficulty}
                </span>
              ) : null}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

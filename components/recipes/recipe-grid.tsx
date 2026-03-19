"use client";

import Link from "next/link";
import { Clock, ChefHat } from "lucide-react";
import { DeletionCountdown } from "./deletion-countdown";

interface RecipeGridRecipe {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  cooking_time: number | null;
  difficulty: string | null;
  deleted_at?: string | null;
}

interface RecipeGridProps {
  recipes: RecipeGridRecipe[];
}

export function RecipeGrid({ recipes }: RecipeGridProps) {
  if (!recipes?.length) {
    return (
      <p className="text-sm text-slate-800">
        No recipes yet. Be the first to{" "}
        <Link
          href="/upload-recipe"
          className="font-medium text-slate-950 underline underline-offset-4"
        >
          share one
        </Link>
        .
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {recipes.map((recipe) => {
        const isPendingDeletion = recipe.deleted_at != null;

        return (
          <Link
            key={recipe.id}
            href={`/recipes/${recipe.id}`}
            className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
              isPendingDeletion
                ? "border-red-200 opacity-70"
                : "border-border"
            }`}
          >
            <div className="flex h-32 w-full items-center justify-center bg-muted">
              <ChefHat className="h-10 w-10 text-muted-foreground/50" />
            </div>
            <div className="flex flex-1 flex-col gap-2 px-3 pb-3 pt-2 text-center">
              <h3
                className={`line-clamp-2 text-sm font-semibold leading-snug text-slate-950 ${
                  isPendingDeletion ? "line-through decoration-red-400" : ""
                }`}
              >
                {recipe.title}
              </h3>
              {recipe.description && !isPendingDeletion ? (
                <p className="line-clamp-2 text-xs text-slate-900">
                  {recipe.description}
                </p>
              ) : null}
              <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium text-slate-900">
                {!isPendingDeletion ? (
                  <>
                    {recipe.category
                      ? recipe.category
                          .split(",")
                          .map((c) => c.trim())
                          .filter(Boolean)
                          .map((c) => (
                            <span
                              key={c}
                              className="rounded-full bg-slate-200 px-2 py-0.5 text-slate-900"
                            >
                              {c}
                            </span>
                          ))
                      : null}
                    {recipe.cooking_time != null ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-slate-900">
                        <Clock className="h-3 w-3" />
                        {recipe.cooking_time} min
                      </span>
                    ) : null}
                    {recipe.difficulty ? (
                      <span className="rounded-full bg-slate-200 px-2 py-0.5 capitalize text-slate-900">
                        {recipe.difficulty}
                      </span>
                    ) : null}
                  </>
                ) : (
                  <DeletionCountdown
                    recipeId={recipe.id}
                    deletedAt={recipe.deleted_at!}
                    variant="badge"
                  />
                )}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

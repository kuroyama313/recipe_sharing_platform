"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useForm, useFieldArray } from "react-hook-form";
import type { Resolver } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { DIFFICULTY_OPTIONS } from "@/types/database";
import { ChevronLeft, Plus, X } from "lucide-react";
import { PageSection } from "@/components/layout/page-section";
import { ContentCard } from "@/components/layout/content-card";
import { updateRecipe } from "./actions";

const MAX_CATEGORIES = 5;

const editRecipeSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  categories: z.array(z.string()).max(MAX_CATEGORIES).default([]),
  ingredients: z.array(z.string()).default([]),
  instructionSteps: z.array(z.string()).default([]),
  cooking_time: z
    .string()
    .optional(),
  difficulty: z
    .enum(["easy", "medium", "hard", "expert", ""])
    .optional()
    .transform((v) => (v === "" ? undefined : v)),
});

interface EditRecipeValues {
  title: string;
  description?: string;
  categories: string[];
  ingredients: string[];
  instructionSteps: string[];
  cooking_time?: string;
  difficulty?: "easy" | "medium" | "hard" | "expert" | "";
}

function parseInstructionSteps(instructions: string): string[] {
  if (!instructions?.trim()) return [""];
  // Strip prefix first, then filter — consistent with the display page.
  // Ensures a step like "1." (number with no content) is excluded.
  const steps = instructions
    .split(/\n\n+/)
    .map((p) => p.replace(/^\d+\.\s*/, "").trim())
    .filter(Boolean);
  // Return [""] so the form always has at least one editable field.
  return steps.length > 0 ? steps : [""];
}

export default function EditRecipePage() {
  const router = useRouter();
  const params = useParams();
  const recipeId = typeof params.id === "string" ? params.id : "";
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showExitPrompt, setShowExitPrompt] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    getValues,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<EditRecipeValues>({
    resolver: zodResolver(editRecipeSchema) as unknown as Resolver<EditRecipeValues>,
    defaultValues: {
      title: "",
      description: "",
      categories: [""],
      ingredients: [""],
      instructionSteps: [""],
      cooking_time: undefined,
      difficulty: undefined,
    },
  });

  // @ts-expect-error – RHF v7 ArrayPath excludes string[] fields; works fine at runtime
  const categoriesArray = useFieldArray({ control, name: "categories" });
  // @ts-expect-error – RHF v7 ArrayPath excludes string[] fields; works fine at runtime
  const ingredientsArray = useFieldArray({ control, name: "ingredients" });
  // @ts-expect-error – RHF v7 ArrayPath excludes string[] fields; works fine at runtime
  const stepsArray = useFieldArray({ control, name: "instructionSteps" });

  useEffect(() => {
    const loadRecipe = async () => {
      if (!recipeId) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace(`/login?redirectTo=/edit-recipe/${recipeId}`);
        return;
      }

      const { data: recipe, error } = await supabase
        .from("recipes")
        .select(
          "id, title, description, ingredients, instructions, cooking_time, difficulty, category, user_id",
        )
        .eq("id", recipeId)
        .single();

      if (error || !recipe) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      if (recipe.user_id !== user.id) {
        router.replace(`/recipes/${recipeId}`);
        return;
      }

      const categoryStr = recipe.category ?? "";
      const categories = categoryStr
        ? categoryStr.split(",").map((c: string) => c.trim()).filter(Boolean)
        : [""];
      const ingredientsStr = recipe.ingredients ?? "";
      const ingredients = ingredientsStr
        ? ingredientsStr
            .split(/\n+/)
            .map((l: string) => l.replace(/^[\s\-*•]+/, "").trim())
            .filter(Boolean)
        : [""];
      const instructionSteps = parseInstructionSteps(recipe.instructions ?? "");

      reset({
        title: recipe.title ?? "",
        description: recipe.description ?? "",
        categories: categories.length ? categories : [""],
        ingredients: ingredients.length ? ingredients : [""],
        instructionSteps: instructionSteps.length ? instructionSteps : [""],
        cooking_time:
          recipe.cooking_time != null ? String(recipe.cooking_time) : undefined,
        difficulty: recipe.difficulty ?? undefined,
      });
      setLoading(false);
    };

    void loadRecipe();
  }, [recipeId, router, reset]);

  // Size category inputs to their text after form is populated
  useEffect(() => {
    if (loading || notFound) return;
    const timer = requestAnimationFrame(() => {
      const inputs = document.querySelectorAll<HTMLInputElement>("[data-category-input]");
      inputs.forEach((el) => {
        if (el.value.trim()) {
          el.style.width = `${Math.max(96, el.scrollWidth + 4)}px`;
        }
      });
    });
    return () => cancelAnimationFrame(timer);
  }, [loading, notFound, categoriesArray.fields.length]);

  const onSubmit = async (values: EditRecipeValues, redirectTo?: string) => {
    setSubmitError(null);

    try {
      const categories = Array.isArray(values.categories) ? values.categories : [""];
      const ingredients = Array.isArray(values.ingredients) ? values.ingredients : [""];
      const instructionSteps = Array.isArray(values.instructionSteps) ? values.instructionSteps : [""];

      const categoryStr =
        categories.map((c) => String(c).trim()).filter(Boolean).join(", ") || null;
      const ingredientsStr = ingredients
        .map((i) => String(i).trim())
        .filter(Boolean)
        .join("\n");
      const instructionsStr = instructionSteps
        .map((s) => String(s).trim())
        .filter(Boolean)
        .map((s, i) => `${i + 1}. ${s}`)
        .join("\n\n");

      const cookingTime = values.cooking_time?.trim()
        ? parseInt(values.cooking_time.trim(), 10) || null
        : null;

      const difficultyVal = values.difficulty;
      const difficultyStr =
        typeof difficultyVal === "string" && difficultyVal.trim()
          ? difficultyVal.trim()
          : null;

      const result = await updateRecipe(recipeId, {
        title: values.title,
        description: values.description?.trim() || null,
        ingredients: ingredientsStr,
        instructions: instructionsStr,
        cooking_time: cookingTime,
        difficulty: difficultyStr,
        category: categoryStr,
      });

      if (!result.success) {
        setSubmitError(result.error);
        return;
      }

      // Mark form as clean so Exit won't prompt after save
      reset(getValues());
      router.push(redirectTo ?? `/recipes/${recipeId}`);
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      setSubmitError(message);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center text-sm text-muted-foreground">
        Loading...
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16">
        <p className="text-sm text-muted-foreground">Recipe not found.</p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Back to dashboard
        </Link>
      </div>
    );
  }

  return (
    <PageSection variant="narrow">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            href={`/recipes/${recipeId}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-slate-950"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Back to recipe
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            Edit recipe
          </h1>
          <p className="text-sm text-slate-700">
            Update your recipe and save changes.
          </p>
        </div>
      </div>

      <ContentCard padding="form" className="space-y-6">
        <form
          onSubmit={handleSubmit((values) => onSubmit(values), (validationErrors) => {
            const first = Object.values(validationErrors ?? {})[0] as { message?: string } | undefined;
            setSubmitError(first?.message ?? "Please fix the form errors below.");
          })}
          className="space-y-6"
        >
          <div className="space-y-4">
            <div className="space-y-1">
              <label
                htmlFor="title"
                className="text-xs font-medium text-slate-800"
              >
                Title <span className="text-red-500">*</span>
              </label>
              <input
                id="title"
                type="text"
                placeholder="e.g. Classic Chocolate Chip Cookies"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
                {...register("title")}
              />
              {errors.title ? (
                <p className="text-xs text-red-500">{errors.title.message}</p>
              ) : null}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="description"
                className="text-xs font-medium text-slate-800"
              >
                Description
              </label>
              <textarea
                id="description"
                rows={2}
                placeholder="Short summary of the dish"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
                {...register("description")}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label
                  htmlFor="cooking_time"
                  className="text-xs font-medium text-slate-800"
                >
                  Cooking time (minutes)
                </label>
                <input
                  id="cooking_time"
                  type="number"
                  min={1}
                  placeholder="30"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
                  {...register("cooking_time")}
                />
                {errors.cooking_time ? (
                  <p className="text-xs text-red-500">
                    {String(errors.cooking_time.message ?? "Invalid cooking time")}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="difficulty"
                  className="text-xs font-medium text-slate-800"
                >
                  Difficulty
                </label>
                <select
                  id="difficulty"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
                  {...register("difficulty")}
                >
                  <option value="">Select</option>
                  {DIFFICULTY_OPTIONS.map((d) => (
                    <option key={d} value={d}>
                      {d.charAt(0).toUpperCase() + d.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-medium text-slate-800">
                Category
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {categoriesArray.fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="flex items-center gap-1 rounded-full border border-slate-500 bg-white shadow-sm"
                  >
                    <input
                      {...register(`categories.${index}`)}
                      placeholder="e.g. Dessert"
                      data-category-input
                      className="min-w-[6rem] w-auto rounded-full bg-transparent px-3 py-1.5 text-sm text-slate-900 outline-none placeholder:text-slate-500 focus:ring-0"
                      onInput={(e) => {
                        const el = e.currentTarget;
                        if (el.value.trim()) {
                          el.style.width = `${Math.max(96, el.scrollWidth + 4)}px`;
                        } else {
                          el.style.width = "";
                        }
                      }}
                      onBlur={(e) => {
                        const el = e.currentTarget;
                        if (el.value.trim()) {
                          el.style.width = `${Math.max(96, el.scrollWidth + 4)}px`;
                        } else {
                          el.style.width = "";
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => categoriesArray.remove(index)}
                      className="rounded-full p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      aria-label="Remove category"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                {categoriesArray.fields.length < MAX_CATEGORIES ? (
                  <button
                    type="button"
                    onClick={() => categoriesArray.append("")}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-500 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    category
                  </button>
                ) : null}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-medium text-slate-800">
                Ingredients
              </span>
              <div className="flex flex-col gap-2">
                {ingredientsArray.fields.map((field, index) => (
                  <div key={field.id} className="flex gap-2">
                    <input
                      {...register(`ingredients.${index}`)}
                      placeholder="e.g. 2 cups flour"
                      className="flex-1 rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm outline-none ring-offset-background placeholder:text-slate-500 focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
                    />
                    <button
                      type="button"
                      onClick={() => ingredientsArray.remove(index)}
                      className="rounded-lg border border-slate-500 bg-white p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      aria-label="Remove ingredient"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => ingredientsArray.append("")}
                  className="inline-flex w-fit items-center gap-1 rounded-full border border-slate-500 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
                >
                  <Plus className="h-3.5 w-3.5" />
                  ingredient
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-medium text-slate-800">
                Instructions
              </span>
              <div className="flex flex-col gap-2">
                {stepsArray.fields.map((field, index) => (
                  <div key={field.id} className="flex gap-2">
                    <span className="flex h-10 w-6 shrink-0 items-center text-xs font-semibold text-slate-600">
                      {index + 1}.
                    </span>
                    <textarea
                      {...register(`instructionSteps.${index}`)}
                      rows={2}
                      placeholder="Describe this step"
                      className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-offset-background placeholder:text-slate-500 focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
                    />
                    <button
                      type="button"
                      onClick={() => stepsArray.remove(index)}
                      className="shrink-0 rounded-lg border border-slate-500 bg-white p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      aria-label="Remove step"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => stepsArray.append("")}
                  className="inline-flex w-fit items-center gap-1 rounded-full border border-slate-500 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
                >
                  <Plus className="h-3.5 w-3.5" />
                  step
                </button>
              </div>
            </div>
          </div>

          {submitError ? (
            <p className="text-xs text-red-500">{submitError}</p>
          ) : null}

          <div className="flex w-full items-center justify-end gap-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-60"
            >
              {isSubmitting ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                if (isDirty) {
                  setShowExitPrompt(true);
                } else {
                  router.push("/my-recipes");
                }
              }}
              className="inline-flex items-center justify-center rounded-full border border-slate-500 bg-white px-4 py-3 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-100 hover:border-slate-600 disabled:opacity-60"
            >
              Exit
            </button>
          </div>
        </form>
      </ContentCard>

      {/* Unsaved changes prompt */}
      {showExitPrompt ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowExitPrompt(false)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-2xl border border-border bg-white p-6 shadow-xl space-y-4">
            <h2 className="text-base font-semibold text-slate-950">
              Unsaved changes
            </h2>
            <p className="text-sm text-slate-700">
              You have unsaved changes. Would you like to save before leaving?
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowExitPrompt(false)}
                className="inline-flex items-center justify-center rounded-full border border-slate-500 bg-white px-4 py-2 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowExitPrompt(false);
                  router.push("/my-recipes");
                }}
                className="inline-flex items-center justify-center rounded-full border border-slate-500 bg-white px-4 py-2 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-100"
              >
                Exit without saving
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={async () => {
                  setShowExitPrompt(false);
                  await handleSubmit(async (values) => {
                    await onSubmit(values, "/my-recipes");
                  }, (validationErrors) => {
                    const first = Object.values(validationErrors ?? {})[0] as { message?: string } | undefined;
                    setSubmitError(first?.message ?? "Please fix the form errors below.");
                  })();
                }}
                className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-60"
              >
                {isSubmitting ? "Saving..." : "Save & exit"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </PageSection>
  );
}

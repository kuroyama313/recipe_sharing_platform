"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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

const MAX_CATEGORIES = 5;

const uploadRecipeSchema = z.object({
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

interface UploadRecipeValues {
  title: string;
  description?: string;
  categories: string[];
  ingredients: string[];
  instructionSteps: string[];
  cooking_time?: string;
  difficulty?: "easy" | "medium" | "hard" | "expert" | "";
}

export default function UploadRecipePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<UploadRecipeValues>({
    resolver: zodResolver(uploadRecipeSchema) as unknown as Resolver<UploadRecipeValues>,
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
    const checkAuth = async () => {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login?redirectTo=/upload-recipe");
        return;
      }

      setLoading(false);
    };

    void checkAuth();
  }, [router]);

  const onSubmit = async (values: UploadRecipeValues) => {
    setSubmitError(null);

    const supabase = createSupabaseBrowserClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/login?redirectTo=/upload-recipe");
      return;
    }

    // Ensure profile exists and auth-synced fields are current.
    // Upsert is atomic — avoids the race condition of check-then-insert.
    // bio is intentionally absent from this payload so it is never overwritten.
    const meta = user.user_metadata ?? {};
    const now = new Date().toISOString();
    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: user.id,
        user_name: meta.user_name ?? `user_${user.id.slice(0, 8)}`,
        full_name: meta.full_name ?? null,
        email: user.email ?? null,
        updated_at: now,
      },
      { onConflict: "id" },
    );

    if (profileError) {
      setSubmitError("Failed to sync your profile. Please try again.");
      return;
    }

    const categoryStr =
      values.categories
        .map((c) => c.trim())
        .filter(Boolean)
        .join(", ") || null;
    const ingredientsStr = values.ingredients
      .map((i) => i.trim())
      .filter(Boolean)
      .join("\n");
    const instructionsStr = values.instructionSteps
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s, i) => `${i + 1}. ${s}`)
      .join("\n\n");

    const { data, error } = await supabase
      .from("recipes")
      .insert({
        user_id: user.id,
        title: values.title,
        description: values.description?.trim() || null,
        ingredients: ingredientsStr,
        instructions: instructionsStr,
        cooking_time: values.cooking_time ?? null,
        difficulty: values.difficulty ?? null,
        category: categoryStr,
      })
      .select("id")
      .single();

    if (error) {
      setSubmitError(error.message);
      return;
    }

    if (data?.id) {
      router.push(`/recipes/${data.id}`);
      router.refresh();
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center text-sm text-muted-foreground">
        Loading...
      </div>
    );
  }

  return (
    <PageSection variant="narrow">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-slate-950"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Back to dashboard
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            Add a recipe
          </h1>
          <p className="text-sm text-slate-700">
            Share your recipe with the community.
          </p>
        </div>
      </div>

      <ContentCard padding="form" className="space-y-6">
        <form onSubmit={handleSubmit((values) => onSubmit(values))} className="space-y-6">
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
                      className="rounded-full bg-transparent px-3 py-1.5 text-sm text-slate-900 outline-none placeholder:text-slate-500 focus:ring-0 min-w-[6rem] w-auto"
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

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-60 sm:w-auto"
          >
            {isSubmitting ? "Publishing..." : "Publish recipe"}
        </button>
        </form>
      </ContentCard>
    </PageSection>
  );
}

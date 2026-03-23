import Link from "next/link";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Clock, User } from "lucide-react";
import { PageSection } from "@/components/layout/page-section";
import { ContentCard } from "@/components/layout/content-card";
import { DeleteRecipeButton } from "./delete-recipe-button";
import { DeletionCountdown } from "@/components/recipes/deletion-countdown";
import { LikeButton } from "./like-button";
import { CommentsSection } from "./comments-section";
import type { CommentWithAuthor } from "./comment-actions";

const DELETION_WINDOW_MS = 72 * 60 * 60 * 1000;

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

function parseInstructionSteps(instructions: string): string[] {
  if (!instructions.trim()) return [];
  return instructions
    .split(/\n\n+/)
    .map((block) => block.replace(/^\d+\.\s*/, "").trim())
    .filter(Boolean);
}

export default async function RecipePage(props: RecipePageProps) {
  const params = await props.params;
  const supabase = await createSupabaseServerClient();

  const { data: recipe } = await supabase
    .from("recipes")
    .select(
      "id, title, description, ingredients, instructions, cooking_time, difficulty, category, user_id, created_at, deleted_at",
    )
    .eq("id", params.id)
    .single();

  if (!recipe) {
    notFound();
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();
  const isAuthor = session?.user?.id === recipe.user_id;

  // Permanently deleted (grace period expired) → 404 for everyone
  const isExpired =
    recipe.deleted_at != null &&
    // eslint-disable-next-line react-hooks/purity -- Date.now() is intentional in a server component
    Date.now() - new Date(recipe.deleted_at).getTime() > DELETION_WINDOW_MS;

  if (isExpired) {
    notFound();
  }

  // Soft-deleted but within grace period → only author can see it
  const isPendingDeletion = recipe.deleted_at != null && !isExpired;
  if (isPendingDeletion && !isAuthor) {
    notFound();
  }

  // Fetch author profile, likes, and comments in parallel
  const [
    { data: authorProfile },
    { count: likeCount },
    { data: userLike },
    { data: rawComments },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("user_name, full_name")
      .eq("id", recipe.user_id)
      .maybeSingle(),
    supabase
      .from("recipe_likes")
      .select("*", { count: "exact", head: true })
      .eq("recipe_id", recipe.id),
    session
      ? supabase
          .from("recipe_likes")
          .select("id")
          .eq("recipe_id", recipe.id)
          .eq("user_id", session.user.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from("recipe_comments")
      .select("id, recipe_id, user_id, content, created_at, updated_at")
      .eq("recipe_id", recipe.id)
      .order("created_at", { ascending: true }),
  ]);

  // Batch-fetch comment authors
  const authorIds = [...new Set((rawComments ?? []).map((c) => c.user_id))];
  const { data: commentProfiles } =
    authorIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, user_name, full_name")
          .in("id", authorIds)
      : { data: [] };

  const profileMap = new Map(
    (commentProfiles ?? []).map((p) => [p.id, p]),
  );

  const comments: CommentWithAuthor[] = (rawComments ?? []).map((c) => {
    const p = profileMap.get(c.user_id);
    return {
      ...c,
      author_name: p?.full_name ?? p?.user_name ?? "Anonymous",
      author_username: p?.user_name ?? null,
    };
  });

  const ingredientList = parseIngredientsText(recipe.ingredients ?? "");
  const instructionSteps = parseInstructionSteps(recipe.instructions ?? "");

  return (
    <PageSection variant="wide">
      <article className="space-y-6">
        {/* Deletion banner — author only, shown during grace period */}
        {isPendingDeletion && isAuthor ? (
          <DeletionCountdown
            recipeId={recipe.id}
            deletedAt={recipe.deleted_at!}
            variant="banner"
          />
        ) : null}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
              {recipe.title}
            </h1>
            {recipe.description ? (
              <p className="max-w-2xl text-sm text-slate-700">
                {recipe.description}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-800">
              {authorProfile ? (
                <Link
                  href={`/profile/${authorProfile.user_name}`}
                  className="inline-flex items-center gap-2 text-slate-800 hover:text-slate-950"
                >
                  <User className="h-4 w-4" />
                  <span>{authorProfile.full_name ?? authorProfile.user_name}</span>
                </Link>
              ) : null}
              {recipe.cooking_time != null ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-slate-900">
                  <Clock className="h-4 w-4" />
                  {recipe.cooking_time} min
                </span>
              ) : null}
              {recipe.difficulty ? (
                <span className="rounded-full bg-slate-200 px-2 py-0.5 capitalize text-slate-900">
                  {recipe.difficulty}
                </span>
              ) : null}
              {recipe.category
                ? recipe.category
                    .split(",")
                    .map((c: string) => c.trim())
                    .filter(Boolean)
                    .map((c: string) => (
                      <span
                        key={c}
                        className="rounded-full bg-slate-200 px-2 py-0.5 text-slate-900"
                      >
                        {c}
                      </span>
                    ))
                : null}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex shrink-0 items-center gap-2">
            {!isPendingDeletion ? (
              <LikeButton
                recipeId={recipe.id}
                initialCount={likeCount ?? 0}
                initialLiked={!!userLike}
                isSignedIn={!!session}
              />
            ) : null}
            {session && !isAuthor ? null : null}
            {!session ? (
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full border border-slate-500 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
              >
                Log in
              </Link>
            ) : null}
            {isAuthor && !isPendingDeletion ? (
              <Link
                href={`/edit-recipe/${recipe.id}`}
                className="inline-flex items-center gap-2 rounded-full border border-slate-500 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
              >
                Edit recipe
              </Link>
            ) : null}
          </div>
        </div>

        {/* Ingredients + Instructions */}
        <div className="flex flex-col gap-8">
          <ContentCard padding="default" className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-800">
              Ingredients
            </h2>
            <ul className="list-disc space-y-1 pl-4 text-sm text-slate-900">
              {ingredientList.length > 0
                ? ingredientList.map((item) => (
                    <li key={item}>{item}</li>
                  ))
                : (
                    <li className="text-slate-700">
                      {recipe.ingredients || "No ingredients listed."}
                    </li>
                  )}
            </ul>
          </ContentCard>

          <ContentCard padding="form" className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-800">
              Instructions
            </h2>
            <ul className="list-disc space-y-2 pl-4 text-sm text-slate-900">
              {instructionSteps.length > 0
                ? instructionSteps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))
                : (
                    <li className="text-slate-700">No instructions listed.</li>
                  )}
            </ul>
          </ContentCard>
        </div>

        {/* Comments — hidden while recipe is pending deletion */}
        {!isPendingDeletion ? (
          <ContentCard padding="form">
            <CommentsSection
              recipeId={recipe.id}
              initialComments={comments}
              currentUserId={session?.user?.id ?? null}
            />
          </ContentCard>
        ) : null}

        {/* Delete button — author only */}
        {isAuthor && !isPendingDeletion ? (
          <div className="flex justify-end pt-2">
            <DeleteRecipeButton recipeId={recipe.id} />
          </div>
        ) : null}
      </article>
    </PageSection>
  );
}

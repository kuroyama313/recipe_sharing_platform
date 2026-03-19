"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function toggleLike(
  recipeId: string,
): Promise<{ liked: boolean; count: number } | { error: string }> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to like recipes." };
  }

  // Check whether this user already liked the recipe
  const { data: existing } = await supabase
    .from("recipe_likes")
    .select("id")
    .eq("recipe_id", recipeId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    await supabase.from("recipe_likes").delete().eq("id", existing.id);
  } else {
    await supabase
      .from("recipe_likes")
      .insert({ recipe_id: recipeId, user_id: user.id });
  }

  const { count } = await supabase
    .from("recipe_likes")
    .select("*", { count: "exact", head: true })
    .eq("recipe_id", recipeId);

  revalidatePath(`/recipes/${recipeId}`);

  return { liked: !existing, count: count ?? 0 };
}

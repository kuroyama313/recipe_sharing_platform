"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface UpdateRecipePayload {
  title: string;
  description: string | null;
  ingredients: string;
  instructions: string;
  cooking_time: number | null;
  difficulty: string | null;
  category: string | null;
}

export async function updateRecipe(
  recipeId: string,
  payload: UpdateRecipePayload,
): Promise<{ success: true } | { success: false; error: string }> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "You must be signed in to update a recipe." };
  }

  const { data, error } = await supabase
    .from("recipes")
    .update({
      title: payload.title,
      description: payload.description,
      ingredients: payload.ingredients,
      instructions: payload.instructions,
      cooking_time: payload.cooking_time,
      difficulty: payload.difficulty,
      category: payload.category,
    })
    .eq("id", recipeId)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    return { success: false, error: error.message };
  }

  if (!data || data.length === 0) {
    return {
      success: false,
      error: "Could not update recipe. You may not have permission.",
    };
  }

  return { success: true };
}

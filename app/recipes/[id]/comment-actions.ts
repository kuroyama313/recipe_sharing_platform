"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface CommentWithAuthor {
  id: string;
  recipe_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  author_name: string;
  author_username: string | null;
}

export async function addComment(
  recipeId: string,
  content: string,
): Promise<{ comment: CommentWithAuthor } | { error: string }> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to comment." };
  }

  const trimmed = content.trim();
  if (!trimmed || trimmed.length > 2000) {
    return { error: "Comment must be between 1 and 2 000 characters." };
  }

  const { data: inserted, error } = await supabase
    .from("recipe_comments")
    .insert({ recipe_id: recipeId, user_id: user.id, content: trimmed })
    .select("id, recipe_id, user_id, content, created_at, updated_at")
    .single();

  if (error || !inserted) {
    return { error: error?.message ?? "Failed to post comment." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("user_name, full_name")
    .eq("id", user.id)
    .maybeSingle();

  revalidatePath(`/recipes/${recipeId}`);

  return {
    comment: {
      ...inserted,
      author_name: profile?.full_name ?? profile?.user_name ?? "Anonymous",
      author_username: profile?.user_name ?? null,
    },
  };
}

export async function updateComment(
  commentId: string,
  recipeId: string,
  content: string,
): Promise<{ success: true } | { error: string }> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in." };
  }

  const trimmed = content.trim();
  if (!trimmed || trimmed.length > 2000) {
    return { error: "Comment must be between 1 and 2 000 characters." };
  }

  const { error } = await supabase
    .from("recipe_comments")
    .update({ content: trimmed })
    .eq("id", commentId)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/recipes/${recipeId}`);
  return { success: true };
}

export async function deleteComment(
  commentId: string,
  recipeId: string,
): Promise<{ success: true } | { error: string }> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in." };
  }

  const { error } = await supabase
    .from("recipe_comments")
    .delete()
    .eq("id", commentId)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/recipes/${recipeId}`);
  return { success: true };
}

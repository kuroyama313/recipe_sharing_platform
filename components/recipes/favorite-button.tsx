"use client";

import { useEffect, useState, useTransition } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface FavoriteButtonProps {
  recipeId: string;
}

export function FavoriteButton({ recipeId }: FavoriteButtonProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();

    const load = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data } = await supabase
        .from("favorites")
        .select("id")
        .eq("user_id", user.id)
        .eq("recipe_id", recipeId)
        .maybeSingle();

      setIsSaved(Boolean(data));
    };

    void load();
  }, [recipeId]);

  const handleToggle = () => {
    startTransition(async () => {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      if (isSaved) {
        await supabase
          .from("favorites")
          .delete()
          .eq("user_id", user.id)
          .eq("recipe_id", recipeId);
        setIsSaved(false);
      } else {
        await supabase.from("favorites").insert({
          user_id: user.id,
          recipe_id: recipeId,
        });
        setIsSaved(true);
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      className="inline-flex items-center gap-2 rounded-full border border-slate-500 bg-white px-3 py-1 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600 disabled:opacity-60"
    >
      {isSaved ? (
        <>
          <BookmarkCheck className="h-3.5 w-3.5 text-primary" />
          Saved
        </>
      ) : (
        <>
          <Bookmark className="h-3.5 w-3.5" />
          Save recipe
        </>
      )}
    </button>
  );
}


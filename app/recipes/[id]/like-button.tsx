"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { toggleLike } from "./like-actions";

interface LikeButtonProps {
  recipeId: string;
  initialCount: number;
  initialLiked: boolean;
  isSignedIn: boolean;
}

export function LikeButton({
  recipeId,
  initialCount,
  initialLiked,
  isSignedIn,
}: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [pending, setPending] = useState(false);

  const handleToggle = async () => {
    if (!isSignedIn || pending) return;

    // Optimistic update
    const nextLiked = !liked;
    const nextCount = nextLiked ? count + 1 : count - 1;
    setLiked(nextLiked);
    setCount(nextCount);
    setPending(true);

    const result = await toggleLike(recipeId);
    setPending(false);

    if ("error" in result) {
      // Revert on error
      setLiked(liked);
      setCount(count);
    } else {
      setLiked(result.liked);
      setCount(result.count);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={pending || !isSignedIn}
      title={isSignedIn ? (liked ? "Unlike" : "Like") : "Sign in to like"}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-sm transition-colors disabled:opacity-60 ${
        liked
          ? "border-red-300 bg-red-50 text-red-600 hover:bg-red-100"
          : "border-slate-500 bg-white text-slate-900 hover:bg-slate-100 hover:border-slate-600"
      }`}
    >
      <Heart
        className={`h-3.5 w-3.5 transition-all ${liked ? "fill-red-500 text-red-500" : ""}`}
      />
      <span>{count > 0 ? count : ""}</span>
      {count === 0 ? "Like" : null}
    </button>
  );
}

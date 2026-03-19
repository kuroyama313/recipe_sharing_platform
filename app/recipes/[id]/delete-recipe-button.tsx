"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { softDeleteRecipe } from "./actions";

export function DeleteRecipeButton({ recipeId }: { recipeId: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleDelete = async () => {
    setLoading(true);
    setError(null);
    const result = await softDeleteRecipe(recipeId);
    setLoading(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setOpen(false);
    router.refresh();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-600 shadow-sm hover:bg-red-50 hover:border-red-400"
      >
        <Trash2 className="h-3.5 w-3.5" />
        Delete
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => { if (!loading) setOpen(false); }}
          />
          <div className="relative z-10 w-full max-w-sm rounded-2xl border border-border bg-white p-6 shadow-xl space-y-4">
            <h2 className="text-base font-semibold text-slate-950">
              Delete this recipe?
            </h2>
            <p className="text-sm text-slate-700">
              Your recipe will be hidden from everyone immediately. You have{" "}
              <strong>72 hours</strong> to undo before it is permanently deleted.
            </p>
            {error ? (
              <p className="text-xs text-red-500">{error}</p>
            ) : null}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center rounded-full border border-slate-500 bg-white px-4 py-2 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-100 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleDelete}
                className="inline-flex items-center justify-center rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-red-700 disabled:opacity-60"
              >
                {loading ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

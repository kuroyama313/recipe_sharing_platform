"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, RotateCcw } from "lucide-react";
import { undoSoftDelete } from "@/app/recipes/[id]/actions";

const DELETION_WINDOW_MS = 72 * 60 * 60 * 1000;

function getMsLeft(deletedAt: string): number {
  const expiresAt = new Date(deletedAt).getTime() + DELETION_WINDOW_MS;
  return Math.max(0, expiresAt - Date.now());
}

function formatTimeLeft(ms: number): string {
  if (ms <= 0) return "Deletion imminent";
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1_000);
  if (h > 0) return `${h}h ${m}m remaining`;
  if (m > 0) return `${m}m ${s}s remaining`;
  return `${s}s remaining`;
}

interface DeletionCountdownProps {
  recipeId: string;
  deletedAt: string;
  /** "banner" for the recipe detail page header; "badge" for recipe grid cards */
  variant?: "banner" | "badge";
}

export function DeletionCountdown({
  recipeId,
  deletedAt,
  variant = "badge",
}: DeletionCountdownProps) {
  const router = useRouter();
  const [msLeft, setMsLeft] = useState(() => getMsLeft(deletedAt));
  const [undoing, setUndoing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const tick = setInterval(() => setMsLeft(getMsLeft(deletedAt)), 1_000);
    return () => clearInterval(tick);
  }, [deletedAt]);

  const handleUndo = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setUndoing(true);
    setError(null);
    const result = await undoSoftDelete(recipeId);
    setUndoing(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    router.refresh();
  };

  if (variant === "banner") {
    return (
      <div className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm text-red-700">
          <Clock className="h-4 w-4 shrink-0" />
          <span>
            <strong>Scheduled for deletion</strong> — {formatTimeLeft(msLeft)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {error ? <p className="text-xs text-red-500">{error}</p> : null}
          <button
            type="button"
            disabled={undoing}
            onClick={handleUndo}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-400 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 shadow-sm hover:bg-red-100 disabled:opacity-60"
          >
            <RotateCcw className="h-3 w-3" />
            {undoing ? "Undoing..." : "Undo deletion"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {error ? <p className="text-[10px] text-red-500">{error}</p> : null}
      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-700">
        <Clock className="h-3 w-3 shrink-0" />
        {formatTimeLeft(msLeft)}
      </span>
      <button
        type="button"
        disabled={undoing}
        onClick={handleUndo}
        className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
      >
        <RotateCcw className="h-2.5 w-2.5" />
        {undoing ? "..." : "Undo"}
      </button>
    </div>
  );
}

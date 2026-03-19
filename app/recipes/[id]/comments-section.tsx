"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageSquare, Pencil, Trash2, X, Check, Send } from "lucide-react";
import {
  addComment,
  updateComment,
  deleteComment,
  type CommentWithAuthor,
} from "./comment-actions";

interface CommentsSectionProps {
  recipeId: string;
  initialComments: CommentWithAuthor[];
  currentUserId: string | null;
}

function formatRelativeTime(dateStr: string): string {
  const ms = Date.now() - new Date(dateStr).getTime();
  const s = Math.floor(ms / 1_000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const d = Math.floor(h / 24);
  if (d >= 30) return new Date(dateStr).toLocaleDateString();
  if (d > 0) return `${d}d ago`;
  if (h > 0) return `${h}h ago`;
  if (m > 0) return `${m}m ago`;
  return "just now";
}

export function CommentsSection({
  recipeId,
  initialComments,
  currentUserId,
}: CommentsSectionProps) {
  const [comments, setComments] = useState<CommentWithAuthor[]>(initialComments);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAdd = async () => {
    if (!newComment.trim() || submitting) return;
    setSubmitting(true);
    setError(null);
    const result = await addComment(recipeId, newComment.trim());
    setSubmitting(false);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setComments((prev) => [...prev, result.comment]);
    setNewComment("");
  };

  const handleUpdate = async (commentId: string) => {
    if (!editContent.trim()) return;
    setError(null);
    const result = await updateComment(commentId, recipeId, editContent.trim());
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId
          ? { ...c, content: editContent.trim(), updated_at: new Date().toISOString() }
          : c,
      ),
    );
    setEditingId(null);
  };

  const handleDelete = async (commentId: string) => {
    setDeletingId(commentId);
    setError(null);
    const result = await deleteComment(commentId, recipeId);
    setDeletingId(null);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setComments((prev) => prev.filter((c) => c.id !== commentId));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-4 w-4 text-slate-700" />
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-800">
          Comments {comments.length > 0 ? `(${comments.length})` : ""}
        </h2>
      </div>

      {/* Comment list */}
      {comments.length > 0 ? (
        <div className="space-y-3">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="space-y-2 rounded-xl border border-border bg-card/50 px-4 py-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
                  <span className="font-semibold text-slate-950">
                    {comment.author_name}
                  </span>
                  <span>·</span>
                  <span>{formatRelativeTime(comment.created_at)}</span>
                  {comment.updated_at !== comment.created_at ? (
                    <span className="text-slate-400">(edited)</span>
                  ) : null}
                </div>
                {currentUserId === comment.user_id ? (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(comment.id);
                        setEditContent(comment.content);
                        setError(null);
                      }}
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      aria-label="Edit comment"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === comment.id}
                      onClick={() => handleDelete(comment.id)}
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      aria-label="Delete comment"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : null}
              </div>

              {editingId === comment.id ? (
                <div className="space-y-2">
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    rows={3}
                    maxLength={2000}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-primary/40"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleUpdate(comment.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                    >
                      <Check className="h-3 w-3" />
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => { setEditingId(null); setError(null); }}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-500 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-100"
                    >
                      <X className="h-3 w-3" />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-900 whitespace-pre-wrap">{comment.content}</p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-600">
          No comments yet. Be the first to share your thoughts!
        </p>
      )}

      {error ? <p className="text-xs text-red-500">{error}</p> : null}

      {/* Add comment form */}
      {currentUserId ? (
        <div className="space-y-2">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment…"
            rows={3}
            maxLength={2000}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-offset-background placeholder:text-slate-400 focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">{newComment.length}/2000</span>
            <button
              type="button"
              disabled={submitting || !newComment.trim()}
              onClick={handleAdd}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? "Posting…" : "Post"}
            </button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-600">
          <Link href="/login" className="font-medium text-primary hover:underline">
            Log in
          </Link>{" "}
          to leave a comment.
        </p>
      )}
    </div>
  );
}

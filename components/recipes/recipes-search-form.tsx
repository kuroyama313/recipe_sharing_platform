import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ContentCard } from "@/components/layout/content-card";
import { DIFFICULTY_OPTIONS } from "@/types/database";

interface RecipesSearchFormProps {
  q?: string;
  category?: string;
  sort?: string;
  difficulty?: string;
  categories: string[];
}

const SORT_OPTIONS = [
  { value: "", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
] as const;

export function RecipesSearchForm({
  q = "",
  category = "",
  sort = "",
  difficulty = "",
  categories,
}: RecipesSearchFormProps) {
  return (
    <ContentCard padding="default" className="space-y-4">
      <form
        method="get"
        action="/recipes"
        className="space-y-4"
        id="recipes-search-form"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3">
          <label htmlFor="recipes-q" className="sr-only">
            Search recipes
          </label>
          <input
            id="recipes-q"
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search by title, description, ingredients, category..."
            className="min-w-0 flex-1 rounded-lg border border-slate-500 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none ring-offset-background placeholder:text-slate-500 focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
            aria-label="Search recipes"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              <Search className="h-3.5 w-3.5" />
              Search
            </button>
            <Link
              href="/recipes"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-500 bg-white px-3 py-2 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600"
              title="Clear filters"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </Link>
          </div>
        </div>

        <details className="group space-y-3">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-semibold text-slate-800 hover:text-slate-950 [&::-webkit-details-marker]:hidden">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Advanced filters
          </summary>
          <div className="flex flex-col gap-3 border-t border-border pt-3 sm:flex-row sm:items-end sm:gap-4">
            <div className="space-y-1">
              <label
                htmlFor="recipes-category"
                className="text-xs font-medium text-slate-800"
              >
                Category
              </label>
              <select
                id="recipes-category"
                name="category"
                defaultValue={category}
                className="w-full rounded-lg border border-slate-500 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1 sm:w-48"
              >
                <option value="">Any category</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label
                htmlFor="recipes-difficulty"
                className="text-xs font-medium text-slate-800"
              >
                Difficulty
              </label>
              <select
                id="recipes-difficulty"
                name="difficulty"
                defaultValue={difficulty}
                className="w-full rounded-lg border border-slate-500 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1 sm:w-48"
              >
                <option value="">Any difficulty</option>
                {DIFFICULTY_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label
                htmlFor="recipes-sort"
                className="text-xs font-medium text-slate-800"
              >
                Sort by
              </label>
              <select
                id="recipes-sort"
                name="sort"
                defaultValue={sort}
                className="w-full rounded-lg border border-slate-500 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1 sm:w-48"
              >
                {SORT_OPTIONS.map(({ value, label }) => (
                  <option key={value || "newest"} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-full border border-slate-500 bg-white px-3 py-2 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600 sm:self-end"
            >
              Apply
            </button>
          </div>
        </details>
      </form>
    </ContentCard>
  );
}

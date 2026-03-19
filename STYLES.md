# Consistent styles for Recipe Sharing Platform

All pages use the same layout and typography from this sheet.

## Layout components (preferred)

- **`<PageSection variant="wide">`** – Main content area: gradient section, max-width 5xl, used for dashboard, recipes list, recipe detail, public profile.
- **`<PageSection variant="narrow">`** – Narrow content: max-width 2xl, used for profile settings, upload recipe, edit recipe, homepage hero.
- **`<ContentCard padding="default">`** – Card block (e.g. instructions, ingredients): rounded-2xl, border, bg-card/70, p-4.
- **`<ContentCard padding="form">`** – Form card: same as above with p-4 sm:p-6.

Import from `@/components/layout/page-section` and `@/components/layout/content-card`.

## Design tokens (globals.css)

- **Colors:** `--background`, `--foreground`, `--primary`, `--primary-foreground`, `--muted`, `--muted-foreground`, `--card`, `--border`. Use via Tailwind: `bg-background`, `text-foreground`, `bg-primary`, etc.
- **Layout tokens:** `--page-section-*`, `--content-card-*` (for reference; layout is applied via components).

## Typography (high contrast)

| Use            | Classes |
|----------------|--------|
| Page title     | `text-2xl font-semibold tracking-tight text-slate-950` |
| Section title  | `text-lg font-semibold tracking-tight text-slate-950` |
| Subtitle/desc  | `text-sm text-slate-700` |
| Labels         | `text-xs font-medium text-slate-800` |
| Form inputs    | `w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1` |
| Primary button | `rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-60` |
| Pill/secondary  | `rounded-full border border-slate-500 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-200 hover:border-slate-600` (high contrast on light backgrounds) |
| Meta pills     | `rounded-full bg-slate-200 px-2 py-0.5 text-slate-900` |

## Recipe grid card

- Outer: `rounded-2xl border border-border bg-card shadow-sm` (plus hover/transition as in RecipeGrid).
- Title: `text-sm font-semibold text-slate-950`.
- Description: `text-xs text-slate-900`.
- Meta row: `text-[11px] font-medium text-slate-900`, pills `bg-slate-200 text-slate-900`.

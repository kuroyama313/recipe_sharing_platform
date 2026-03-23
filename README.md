# Recipe Sharing Platform

A full-stack web app where users can upload, discover, and save recipes. Built with **Next.js 15**, **Supabase**, **Tailwind CSS**, and **React Hook Form**.

---

## Features

- **Auth** — Sign up, log in, forgot password (Supabase Auth)
- **Upload & edit recipes** — Title, description, ingredients, step-by-step instructions, category tags, cooking time, difficulty
- **Community recipes** — Browse and search all recipes; filter by category, difficulty, recency
- **Recipe detail** — Ingredients list, instructions, author profile link, like button, comments
- **Dashboard** — Most popular, newest, and your own recipes at a glance
- **My recipes** — Your full recipe list with search
- **Favorites** — All recipes you've liked, searchable
- **Public profiles** — View any user's published recipes
- **Soft delete** — Recipes are hidden for 72 hours before permanent removal; undo available during that window
- **Loading states** — Skeleton screens on every page

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router, React Server Components) |
| Database & Auth | Supabase (PostgreSQL + Row Level Security) |
| Styling | Tailwind CSS v4 |
| Forms | React Hook Form + Zod |
| Icons | Lucide React |

---

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Fill in your Supabase project URL and anon key. See **[SUPABASE_SETUP.md](./SUPABASE_SETUP.md)** for full instructions.

### 3. Run database migrations

In your Supabase project, run the SQL files in order:

```
supabase/migrations/add_deleted_at_to_recipes.sql
supabase/migrations/add_likes_and_comments.sql
```

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Project structure

```
app/
  dashboard/          # Authenticated home: popular, new, my recipes
  recipes/            # Community recipe search & browse
  recipes/[id]/       # Recipe detail, likes, comments
  my-recipes/         # Current user's recipes
  favorites/          # Recipes the user has liked
  upload-recipe/      # New recipe form
  edit-recipe/[id]/   # Edit an existing recipe
  profile/            # Profile settings (name, bio, password)
  profile/[username]/ # Public profile page
  login/              # Auth pages
  signup/
  reset-password/
components/
  layout/             # Navbar, PageSection, ContentCard
  recipes/            # RecipeGrid, SkeletonRecipeGrid, DeletionCountdown, …
  shared/             # Skeleton primitive
lib/
  supabase/           # Browser + server Supabase clients
supabase/
  migrations/         # SQL migration scripts
types/
  database.ts         # Shared TypeScript types (Profile, Recipe, …)
```

---

## Deploying to Vercel

1. Push to GitHub.
2. Import the repo in [Vercel](https://vercel.com/new).
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as environment variables.
4. Deploy.

See [Next.js deployment docs](https://nextjs.org/docs/app/building-your-application/deploying) for details.

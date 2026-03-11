# Supabase setup (step-by-step)

Follow these steps to connect this app to your Supabase project.

---

## Step 1: Get your project URL and anon key

1. Open [Supabase Dashboard](https://supabase.com/dashboard) and select your project.
2. Go to **Project Settings** (gear icon) → **API**.
3. Copy:
   - **Project URL** (e.g. `https://xxxx.supabase.co`)
   - **anon public** key (under “Project API keys”)

---

## Step 2: Add environment variables locally

1. In the project root, create a file named `.env.local` (it is git-ignored).
2. Add:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

3. Replace the placeholder values with the URL and anon key from Step 1.
4. Save the file.

---

## Step 3: Confirm database tables

Your Supabase project should already have:

- **profiles** — `id`, `user_name`, `full_name`, `created_at`, `updated_at`
- **recipes** — `id`, `created_at`, `user_id`, `title`, `description`, `ingredients`, `cooking_time`, `difficulty`, `category`, `instructions`

If you use the trigger from earlier, new sign-ups will get a row in `profiles` automatically. Otherwise, ensure `profiles.id` references `auth.users(id)` and `recipes.user_id` references `profiles(id)`.

---

## Step 4: Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The homepage will load recipes from Supabase. If you see “Supabase environment variables are not set”, double-check `.env.local` and that the variable names match exactly.

---

## Step 5: (Optional) Add a test recipe via Supabase

1. In Supabase Dashboard go to **Table Editor** → **recipes**.
2. Click **Insert row** and fill in:
   - `user_id`: copy an existing `profiles.id` (or create a profile first and use its `id`)
   - `title`, `ingredients`, `instructions` (required)
   - Optionally: `description`, `cooking_time`, `difficulty`, `category`
3. Save. The new recipe should appear on the homepage and at `/recipes`.

---

## Summary

| What                | Where / How                                      |
|---------------------|---------------------------------------------------|
| Project URL         | Supabase → Project Settings → API → Project URL   |
| Anon key            | Supabase → Project Settings → API → anon public   |
| Local env file      | `.env.local` in project root                     |
| Session refresh     | Handled by `middleware.ts` (no extra config)      |
| Types               | `types/database.ts` (Profile, Recipe)             |

Once `.env.local` is set and the tables exist, the app is ready to use.

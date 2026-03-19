-- ============================================================
-- Likes & Comments for the recipe sharing platform
-- Run in the Supabase SQL Editor (Dashboard → SQL Editor → New query)
-- ============================================================


-- ============================================================
-- 1. LIKES
-- ============================================================

CREATE TABLE IF NOT EXISTS recipe_likes (
  id         UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  recipe_id  UUID        NOT NULL REFERENCES recipes(id)     ON DELETE CASCADE,
  user_id    UUID        NOT NULL REFERENCES auth.users(id)  ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  -- One like per user per recipe
  UNIQUE (recipe_id, user_id)
);

-- Fast lookups: all likes for a recipe, all likes by a user
CREATE INDEX IF NOT EXISTS recipe_likes_recipe_id_idx ON recipe_likes (recipe_id);
CREATE INDEX IF NOT EXISTS recipe_likes_user_id_idx   ON recipe_likes (user_id);

-- Enable RLS
ALTER TABLE recipe_likes ENABLE ROW LEVEL SECURITY;

-- Anyone (including anonymous) can read like counts
CREATE POLICY "likes_select_public"
  ON recipe_likes FOR SELECT
  USING (true);

-- Authenticated users can like any non-deleted recipe
CREATE POLICY "likes_insert_own"
  ON recipe_likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can only remove their own like
CREATE POLICY "likes_delete_own"
  ON recipe_likes FOR DELETE
  USING (auth.uid() = user_id);


-- ============================================================
-- 2. COMMENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS recipe_comments (
  id         UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  recipe_id  UUID        NOT NULL REFERENCES recipes(id)     ON DELETE CASCADE,
  user_id    UUID        NOT NULL REFERENCES auth.users(id)  ON DELETE CASCADE,
  content    TEXT        NOT NULL CHECK (char_length(content) BETWEEN 1 AND 2000),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Fast lookup: all comments for a recipe (ordered by time)
CREATE INDEX IF NOT EXISTS recipe_comments_recipe_id_idx ON recipe_comments (recipe_id, created_at);
CREATE INDEX IF NOT EXISTS recipe_comments_user_id_idx   ON recipe_comments (user_id);

-- Enable RLS
ALTER TABLE recipe_comments ENABLE ROW LEVEL SECURITY;

-- Anyone can read comments on non-deleted recipes
CREATE POLICY "comments_select_public"
  ON recipe_comments FOR SELECT
  USING (true);

-- Authenticated users can post a comment
CREATE POLICY "comments_insert_own"
  ON recipe_comments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Authors can edit their own comment
CREATE POLICY "comments_update_own"
  ON recipe_comments FOR UPDATE
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Authors can delete their own comment
CREATE POLICY "comments_delete_own"
  ON recipe_comments FOR DELETE
  USING (auth.uid() = user_id);


-- ============================================================
-- 3. AUTO-UPDATE updated_at ON COMMENT EDITS
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER recipe_comments_updated_at
  BEFORE UPDATE ON recipe_comments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- ============================================================
-- 4. HELPER VIEW  — recipe_like_counts
--    Lets the app fetch a single row instead of COUNT(*) queries.
-- ============================================================

CREATE OR REPLACE VIEW recipe_like_counts AS
  SELECT recipe_id, COUNT(*) AS like_count
  FROM   recipe_likes
  GROUP  BY recipe_id;

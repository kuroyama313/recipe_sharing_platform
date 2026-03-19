-- Add soft-delete support to the recipes table.
-- Run this in the Supabase SQL Editor (or via `supabase db push` if using the CLI).

ALTER TABLE recipes
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;

-- Optional: index so filtering non-deleted rows is fast.
CREATE INDEX IF NOT EXISTS recipes_deleted_at_idx ON recipes (deleted_at)
  WHERE deleted_at IS NOT NULL;

-- Optional: schedule permanent cleanup via pg_cron (requires pg_cron extension enabled).
-- This deletes recipes whose 72-hour grace period has expired.
-- SELECT cron.schedule(
--   'purge-soft-deleted-recipes',
--   '0 * * * *',   -- every hour
--   $$DELETE FROM recipes WHERE deleted_at IS NOT NULL AND deleted_at < NOW() - INTERVAL '72 hours'$$
-- );

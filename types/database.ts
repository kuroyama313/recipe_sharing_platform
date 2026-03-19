/**
 * Types matching your Supabase tables (profiles + recipes).
 * Keep in sync with the ERD / database schema.
 */

export interface Profile {
  id: string;
  user_name: string;
  full_name: string | null;
  email: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export interface Recipe {
  id: string;
  created_at: string;
  user_id: string;
  title: string;
  description: string | null;
  ingredients: string;
  cooking_time: number | null;
  difficulty: string | null;
  category: string | null;
  instructions: string;
}

/** Difficulty options enforced in DB (easy | medium | hard | expert) */
export const DIFFICULTY_OPTIONS = [
  "easy",
  "medium",
  "hard",
  "expert",
] as const;

export type Difficulty = (typeof DIFFICULTY_OPTIONS)[number];

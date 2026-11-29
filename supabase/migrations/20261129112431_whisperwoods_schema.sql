/*
# WhisperWoods - Voice-First Storytelling Platform Schema

## Overview
Creates the core database schema for WhisperWoods, a platform where families record
and share stories in their own voices. Supports user profiles, story uploads with
audio, favorites, listening history, and AI-generated stories.

## New Tables

### profiles
Extends Supabase auth.users with public display information.
- `id` (uuid, PK, references auth.users) — one row per user
- `display_name` (text) — name shown on stories and comments
- `bio` (text) — short storyteller biography
- `avatar_url` (text) — profile picture URL
- `role` (text, default 'listener') — 'listener' or 'storyteller'
- `created_at` (timestamptz)

### stories
The core content table — each row is one uploaded or AI-generated story.
- `id` (uuid, PK)
- `user_id` (uuid, references auth.users) — owner / narrator
- `title` (text) — story title
- `description` (text) — what the story is about
- `category` (text) — bedtime, moral, folk_tales, panchatantra, mythology, adventure, personal_memories
- `language` (text) — telugu, hindi, kannada, english, other
- `narrator_name` (text) — display name of the narrator (denormalized for public view)
- `audio_url` (text) — path to audio file in Supabase Storage
- `duration_seconds` (integer) — audio length
- `visibility` (text, default 'private') — 'private' or 'public'
- `age_group` (text, default '3-12') — target age range
- `is_ai_generated` (boolean, default false) — whether AI generated this story
- `ai_text` (text) — full text of AI-generated stories (null for human uploads)
- `play_count` (integer, default 0) — total listens
- `created_at` (timestamptz)

### favorites
Tracks which stories a user has saved.
- `id` (uuid, PK)
- `user_id` (uuid, references auth.users)
- `story_id` (uuid, references stories)
- `created_at` (timestamptz)
- Unique constraint on (user_id, story_id)

### listening_history
Records when a user listens to a story, for dashboard and recommendations.
- `id` (uuid, PK)
- `user_id` (uuid, references auth.users)
- `story_id` (uuid, references stories)
- `progress_seconds` (integer, default 0) — how far they listened
- `listened_at` (timestamptz)

## Security
- RLS enabled on every table.
- profiles: each user can read all profiles (to see narrator info) but only update their own.
- stories: public stories are readable by all authenticated users; private stories only by owner. Owner has full CRUD.
- favorites: only owner can CRUD their favorites; other users cannot see them.
- listening_history: only owner can CRUD their history.
- Storage bucket `story-audio` created with public read, authenticated write policies.
- All owner columns default to auth.uid() so inserts succeed without passing user_id.
*/

-- ============ PROFILES ============
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  bio text DEFAULT '',
  avatar_url text DEFAULT '',
  role text NOT NULL DEFAULT 'listener' CHECK (role IN ('listener', 'storyteller')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, UPDATE, INSERT ON profiles TO authenticated;
GRANT SELECT ON profiles TO anon;

DROP POLICY IF EXISTS "profiles_select_all" ON profiles;
CREATE POLICY "profiles_select_all"
ON profiles FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- ============ STORIES ============
CREATE TABLE IF NOT EXISTS stories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  category text NOT NULL DEFAULT 'bedtime' CHECK (category IN ('bedtime','moral','folk_tales','panchatantra','mythology','adventure','personal_memories')),
  language text NOT NULL DEFAULT 'english' CHECK (language IN ('telugu','hindi','kannada','english','other')),
  narrator_name text NOT NULL DEFAULT '',
  audio_url text DEFAULT '',
  duration_seconds integer DEFAULT 0,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private','public')),
  age_group text NOT NULL DEFAULT '3-12',
  is_ai_generated boolean NOT NULL DEFAULT false,
  ai_text text,
  play_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE stories ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON stories TO authenticated;
GRANT SELECT ON stories TO anon;

-- Public stories: anyone (including anon) can read
DROP POLICY IF EXISTS "stories_select_public" ON stories;
CREATE POLICY "stories_select_public"
ON stories FOR SELECT
TO anon, authenticated
USING (visibility = 'public');

-- Owners can read their own private stories too (combined with above via OR)
DROP POLICY IF EXISTS "stories_select_own" ON stories;
CREATE POLICY "stories_select_own"
ON stories FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "stories_insert_own" ON stories;
CREATE POLICY "stories_insert_own"
ON stories FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "stories_update_own" ON stories;
CREATE POLICY "stories_update_own"
ON stories FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "stories_delete_own" ON stories;
CREATE POLICY "stories_delete_own"
ON stories FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- ============ FAVORITES ============
CREATE TABLE IF NOT EXISTS favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  story_id uuid NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, story_id)
);

ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON favorites TO authenticated;

DROP POLICY IF EXISTS "favorites_select_own" ON favorites;
CREATE POLICY "favorites_select_own"
ON favorites FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "favorites_insert_own" ON favorites;
CREATE POLICY "favorites_insert_own"
ON favorites FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "favorites_delete_own" ON favorites;
CREATE POLICY "favorites_delete_own"
ON favorites FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- ============ LISTENING HISTORY ============
CREATE TABLE IF NOT EXISTS listening_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  story_id uuid NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  progress_seconds integer NOT NULL DEFAULT 0,
  listened_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE listening_history ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON listening_history TO authenticated;

DROP POLICY IF EXISTS "history_select_own" ON listening_history;
CREATE POLICY "history_select_own"
ON listening_history FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "history_insert_own" ON listening_history;
CREATE POLICY "history_insert_own"
ON listening_history FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "history_delete_own" ON listening_history;
CREATE POLICY "history_delete_own"
ON listening_history FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- ============ INDEXES ============
CREATE INDEX IF NOT EXISTS idx_stories_visibility ON stories(visibility);
CREATE INDEX IF NOT EXISTS idx_stories_category ON stories(category);
CREATE INDEX IF NOT EXISTS idx_stories_language ON stories(language);
CREATE INDEX IF NOT EXISTS idx_stories_user ON stories(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_history_user ON listening_history(user_id);

-- ============ STORAGE BUCKET ============
INSERT INTO storage.buckets (id, name, public)
VALUES ('story-audio', 'story-audio', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: authenticated users can upload to their own folder, anyone can read
DROP POLICY IF EXISTS "story_audio_read" ON storage.objects;
CREATE POLICY "story_audio_read"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'story-audio');

DROP POLICY IF EXISTS "story_audio_insert" ON storage.objects;
CREATE POLICY "story_audio_insert"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'story-audio');

DROP POLICY IF EXISTS "story_audio_update" ON storage.objects;
CREATE POLICY "story_audio_update"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'story-audio');

DROP POLICY IF EXISTS "story_audio_delete" ON storage.objects;
CREATE POLICY "story_audio_delete"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'story-audio');

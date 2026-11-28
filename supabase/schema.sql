-- Liulián 榴莲 (Durian Chinese Studio) - Supabase PostgreSQL Schema
-- Run this script in your Supabase SQL Editor to create all required tables and RLS policies.

create extension if not exists "uuid-ossp";

-- 1. Videos Table (Library, Explore, Shorts, Custom Imports)
create table if not exists public.videos (
  id text primary key,
  title_zh text not null,
  title_TRAD text not null,
  title_pinyin text not null,
  title_vi text not null,
  title_en text not null,
  description_vi text not null,
  description_en text not null,
  youtube_id text,
  video_url text,
  thumbnail_url text not null,
  duration_seconds integer not null default 180,
  duration_label text not null default '03:00',
  hsk_level text not null default 'HSK2', -- HSK1..HSK6
  category text not null default 'Beginner',
  tab_section text not null default 'library', -- library | explore | shorts
  learners_count text not null default '12.4K',
  uploader text not null default 'Liulián Official',
  created_ago text not null default '2d ago',
  tags text[] not null default '{}',
  subtitles jsonb not null default '[]'::jsonb,
  vocabulary jsonb not null default '[]'::jsonb,
  quiz jsonb not null default '[]'::jsonb,
  mindmap jsonb not null default '{}'::jsonb,
  study_guide jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 2. Saved Vocabulary (Sổ Từ Vựng HSK của người học)
create table if not exists public.saved_vocabulary (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null default 'guest-learner',
  video_id text references public.videos(id) on delete set null,
  hanzi text not null,
  traditional text not null,
  pinyin text not null,
  tone_numbers int[] not null default '{}',
  hsk_level text not null default 'HSK1',
  meaning_vi text not null,
  meaning_en text not null,
  example_zh text,
  example_pinyin text,
  example_vi text,
  mastery_level integer not null default 1, -- 1..5 SRS
  created_at timestamptz not null default now(),
  unique(user_id, hanzi)
);

-- 3. Shadowing Attempts & Acoustic Scores (Lịch sử chấm điểm phát âm, thanh điệu, DTW)
create table if not exists public.shadowing_attempts (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null default 'guest-learner',
  video_id text not null,
  sentence_index integer not null,
  sentence_hanzi text not null,
  overall_score numeric(5,2) not null,
  accuracy_score numeric(5,2) not null,
  tone_score numeric(5,2) not null,
  fluency_score numeric(5,2) not null,
  rhythm_score numeric(5,2) not null,
  engine_used text not null default 'hybrid-pitch-dtw',
  character_scores jsonb not null default '[]'::jsonb,
  pitch_contour_user jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 4. User Notes & Comments on Video Timestamps
create table if not exists public.video_notes (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null default 'guest-learner',
  video_id text not null,
  timestamp_sec numeric(8,2) not null default 0,
  content text not null,
  is_public_comment boolean not null default false,
  author_name text not null default 'Bạn học Sầu Riêng',
  created_at timestamptz not null default now()
);

-- Enable public read/write for demo & personal workspace (Customize auth.uid() when enabling Supabase Auth)
alter table public.videos enable row level security;
alter table public.saved_vocabulary enable row level security;
alter table public.shadowing_attempts enable row level security;
alter table public.video_notes enable row level security;

create policy "Public access videos" on public.videos for all using (true) with check (true);
create policy "Public access saved_vocabulary" on public.saved_vocabulary for all using (true) with check (true);
create policy "Public access shadowing_attempts" on public.shadowing_attempts for all using (true) with check (true);
create policy "Public access video_notes" on public.video_notes for all using (true) with check (true);

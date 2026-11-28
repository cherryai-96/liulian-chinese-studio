'use client';

import React, { useState, useEffect } from 'react';
import { Database, CheckCircle2, AlertCircle, Copy, X, UploadCloud, Sparkles } from 'lucide-react';
import { getSupabaseConfig, saveSupabaseConfig } from '@/lib/supabase';
import { useAppStore } from '@/store/useAppStore';

interface SupabaseModalProps {
  open: boolean;
  onClose: () => void;
}

const SQL_SNIPPET = `-- Chạy đoạn SQL này 1 lần trong Supabase SQL Editor của bạn:
create extension if not exists "uuid-ossp";

create table if not exists public.videos (
  id text primary key,
  title_zh text not null,
  title_trad text not null,
  title_pinyin text not null,
  title_vi text not null,
  title_en text not null,
  description_vi text not null,
  description_en text not null,
  youtube_id text,
  video_url text,
  thumbnail_url text not null,
  duration_seconds int not null default 180,
  duration_label text not null default '03:00',
  hsk_level text not null default 'HSK2',
  category text not null default 'Beginner',
  tab_section text not null default 'library',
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

create table if not exists public.saved_vocabulary (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null default 'guest-learner',
  video_id text,
  hanzi text not null,
  traditional text not null,
  pinyin text not null,
  tone_numbers int[] not null default '{}',
  hsk_level text not null default 'HSK1',
  meaning_vi text not null,
  meaning_en text not null,
  mastery_level int not null default 1,
  created_at timestamptz not null default now(),
  unique(user_id, hanzi)
);

create table if not exists public.shadowing_attempts (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null default 'guest-learner',
  video_id text not null,
  sentence_index int not null,
  sentence_hanzi text not null,
  overall_score numeric(5,2) not null,
  accuracy_score numeric(5,2) not null,
  tone_score numeric(5,2) not null,
  fluency_score numeric(5,2) not null,
  rhythm_score numeric(5,2) not null,
  engine_used text not null,
  character_scores jsonb not null default '[]'::jsonb,
  pitch_contour_user jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.video_notes (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null default 'guest-learner',
  video_id text not null,
  timestamp_sec numeric(8,2) not null default 0,
  content text not null,
  is_public_comment boolean not null default false,
  author_name text not null default 'Bạn học Sầu Riêng',
  created_at timestamptz not null default now()
);`;

export function SupabaseConfigModal({ open, onClose }: SupabaseModalProps) {
  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [groqKey, setGroqKey] = useState('');
  const [azureKey, setAzureKey] = useState('');
  const [azureRegion, setAzureRegion] = useState('eastasia');
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const { syncFromSupabase, seedVideosToSupabase, supabaseConnected, supabaseStatusMsg } =
    useAppStore();

  useEffect(() => {
    if (open) {
      const cfg = getSupabaseConfig();
      if (cfg) {
        setUrl(cfg.url);
        setAnonKey(cfg.anonKey);
      }
      if (typeof window !== 'undefined') {
        setGeminiKey(window.localStorage.getItem('liulian_gemini_key') || '');
        setGroqKey(window.localStorage.getItem('liulian_groq_key') || '');
        setAzureKey(window.localStorage.getItem('liulian_azure_key') || '');
        setAzureRegion(window.localStorage.getItem('liulian_azure_region') || 'eastasia');
      }
    }
  }, [open]);

  if (!open) return null;

  const handleSave = async () => {
    saveSupabaseConfig(url, anonKey);
    if (typeof window !== 'undefined') {
      if (geminiKey.trim()) window.localStorage.setItem('liulian_gemini_key', geminiKey.trim());
      else window.localStorage.removeItem('liulian_gemini_key');

      if (groqKey.trim()) window.localStorage.setItem('liulian_groq_key', groqKey.trim());
      else window.localStorage.removeItem('liulian_groq_key');

      if (azureKey.trim()) {
        window.localStorage.setItem('liulian_azure_key', azureKey.trim());
        window.localStorage.setItem('liulian_azure_region', azureRegion.trim());
      } else {
        window.localStorage.removeItem('liulian_azure_key');
      }
    }
    await syncFromSupabase();
    setFeedback({
      ok: true,
      text: 'Đã lưu toàn bộ khóa kết nối (Supabase + AI ASR Subtitles + Azure Speech GOP)!'
    });
  };

  const handleSeed = async () => {
    saveSupabaseConfig(url, anonKey);
    const res = await seedVideosToSupabase();
    setFeedback({ ok: res.ok, text: res.message });
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SQL_SNIPPET);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-durian-900 text-white">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-musang-400" />
            <div>
              <h3 className="font-bold text-base">
                Trung Tâm Kết Nối Supabase, YouTube ASR & Chấm Điểm Phát Âm
              </h3>
              <p className="text-xs text-durian-200">
                Nhập khóa của bạn để kích hoạt DB thật, tự nhận diện âm thanh video không phụ đề & chấm điểm Cloud
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-durian-100"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="flex items-center justify-between p-3 rounded-xl bg-durian-50 dark:bg-zinc-800/80 border border-durian-200 dark:border-zinc-700">
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              {supabaseConnected ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
              )}
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                {supabaseStatusMsg}
              </span>
            </div>
          </div>

          {/* 1. Supabase Keys */}
          <div className="space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-durian-800 dark:text-musang-400">
              1. Kết nối Supabase PostgreSQL của bạn
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="NEXT_PUBLIC_SUPABASE_URL (https://xxx.supabase.co)"
                className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs"
              />
              <input
                type="password"
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                placeholder="NEXT_PUBLIC_SUPABASE_ANON_KEY (eyJhbGci...)"
                className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs"
              />
            </div>
          </div>

          {/* 2. AI Audio ASR & Subtitle Generation Keys */}
          <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-durian-800 dark:text-musang-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              2. Nhận diện âm thanh Video KHÔNG có phụ đề (Whisper Large-V3 / Gemini 2.0 Audio)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="GEMINI_API_KEY (Nghe audio tạo sub + Dịch Việt/Anh + AI Tutor)"
                className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs"
              />
              <input
                type="password"
                value={groqKey}
                onChange={(e) => setGroqKey(e.target.value)}
                placeholder="GROQ_API_KEY (Chạy Whisper-Large-V3 bóc tách timestamp cực nhanh)"
                className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs"
              />
            </div>
          </div>

          {/* 3. Azure Speech Pronunciation Assessment */}
          <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-durian-800 dark:text-musang-400">
              3. Chấm điểm Phoneme GOP Cloud (Azure Cognitive Speech zh-CN)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <input
                  type="password"
                  value={azureKey}
                  onChange={(e) => setAzureKey(e.target.value)}
                  placeholder="AZURE_SPEECH_KEY (Tùy chọn - có sẵn Pitch DTW 60fps trên trình duyệt)"
                  className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs"
                />
              </div>
              <input
                type="text"
                value={azureRegion}
                onChange={(e) => setAzureRegion(e.target.value)}
                placeholder="Region (eastasia)"
                className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs"
              />
            </div>
          </div>

          {/* SQL Schema Box */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Bảng SQL cho Supabase (Bấm Copy SQL → dán vào Supabase SQL Editor → bấm Run)
              </span>
              <button
                onClick={handleCopySql}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-durian-100 dark:bg-zinc-800 text-durian-800 dark:text-durian-300 hover:bg-durian-200"
              >
                <Copy className="w-3.5 h-3.5" />
                {copied ? 'Đã copy SQL!' : 'Copy SQL'}
              </button>
            </div>
            <pre className="p-3 rounded-xl bg-zinc-950 text-zinc-200 text-[11px] font-mono overflow-x-auto max-h-28">
              {SQL_SNIPPET}
            </pre>
          </div>

          {feedback && (
            <div
              className={`p-3 rounded-xl text-xs font-medium ${
                feedback.ok
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-950/50 dark:text-rose-300'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              onClick={handleSeed}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-musang-100 text-musang-700 hover:bg-musang-200 transition"
            >
              <UploadCloud className="w-4 h-4" />
              Đẩy dữ liệu mẫu HSK 1-6 lên Supabase
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                Đóng
              </button>
              <button
                onClick={handleSave}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-durian-600 hover:bg-durian-700 text-white shadow-sm transition"
              >
                Lưu Cấu Hình & Kết Nối
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

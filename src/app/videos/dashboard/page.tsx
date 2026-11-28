'use client';

import React from 'react';
import Link from 'next/link';
import {
  Flame,
  Trophy,
  BookMarked,
  Mic2,
  Play,
  TrendingUp,
  Bot,
  GraduationCap,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAppStore } from '@/store/useAppStore';

export default function DashboardPage() {
  const { uiLang, targetHsk, streakDays, videos, savedWords, shadowingHistory } = useAppStore();

  const attempts = Object.values(shadowingHistory);
  const avgShadowingScore =
    attempts.length > 0
      ? Math.round(attempts.reduce((s, a) => s + a.overallScore, 0) / attempts.length)
      : 88;

  const weekDays = [
    { day: 'T2', done: true },
    { day: 'T3', done: true },
    { day: 'T4', done: true },
    { day: 'T5', done: true },
    { day: 'T6', done: true },
    { day: 'T7', done: true },
    { day: 'CN', done: true }
  ];

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Welcome Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-durian-900 via-durian-800 to-durian-700 text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-musang-400 text-durian-950 text-[11px] font-extrabold">
              {targetHsk} LEARNING DASHBOARD
            </span>
            <h1 className="text-2xl font-extrabold">
              {uiLang === 'vi'
                ? 'Bảng Điều Khiển Học Tiếng Trung LIULIAN'
                : 'LIULIAN Mandarin Learning Dashboard'}
            </h1>
            <p className="text-xs sm:text-sm text-durian-100">
              {uiLang === 'vi'
                ? 'Theo dõi chuỗi ngày học, điểm Shadowing trung bình, từ vựng HSK và tiếp tục bài học dở dang.'
                : 'Track your daily streak, average Shadowing scores, HSK vocabulary, and resume lessons.'}
            </p>
          </div>
          <Link
            href={`/videos/start/${videos[0]?.id || 'cmuwt83s12bsioh6lghbyq4ym'}`}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-musang-400 hover:bg-musang-300 text-durian-950 text-xs sm:text-sm font-extrabold shadow-md shrink-0 transition"
          >
            <Play className="w-4 h-4 fill-durian-950" />
            {uiLang === 'vi' ? 'Tiếp tục học ngay' : 'Resume Learning'}
          </Link>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-500">
              <span>{uiLang === 'vi' ? 'Chuỗi ngày học' : 'Daily Streak'}</span>
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
            </div>
            <div className="text-2xl font-extrabold text-durian-900 dark:text-white mt-2">
              {streakDays} {uiLang === 'vi' ? 'ngày' : 'days'}
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              {weekDays.map((w) => (
                <span
                  key={w.day}
                  className="w-6 h-6 rounded-full bg-musang-300 text-durian-950 text-[10px] font-extrabold flex items-center justify-center"
                >
                  {w.day}
                </span>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-500">
              <span>{uiLang === 'vi' ? 'Điểm Shadowing TB' : 'Avg Shadowing Score'}</span>
              <Trophy className="w-4 h-4 text-durian-600" />
            </div>
            <div className="text-2xl font-extrabold text-durian-700 dark:text-musang-400 mt-2">
              {avgShadowingScore}/100
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">
              {attempts.length} {uiLang === 'vi' ? 'câu đã chấm âm học' : 'scored sentences'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-500">
              <span>{uiLang === 'vi' ? 'Từ vựng HSK đã lưu' : 'Saved Vocabulary'}</span>
              <BookMarked className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-extrabold text-zinc-900 dark:text-white mt-2">
              {savedWords.length} {uiLang === 'vi' ? 'từ' : 'words'}
            </div>
            <Link
              href="/videos/vocabulary"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-durian-600 mt-1 hover:underline"
            >
              {uiLang === 'vi' ? 'Ôn tập Flashcards →' : 'Review Flashcards →'}
            </Link>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-500">
              <span>{uiLang === 'vi' ? 'Kho Video sẵn sàng' : 'Available Lessons'}</span>
              <TrendingUp className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-extrabold text-zinc-900 dark:text-white mt-2">
              {videos.length} videos
            </div>
            <Link
              href="/videos"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-durian-600 mt-1 hover:underline"
            >
              {uiLang === 'vi' ? 'Mở Kho Video HSK →' : 'Open Video Library →'}
            </Link>
          </div>
        </div>

        {/* Quick Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/videos/speaking"
            className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 hover:border-durian-500 transition space-y-2"
          >
            <div className="w-10 h-10 rounded-xl bg-durian-100 dark:bg-zinc-800 text-durian-700 dark:text-musang-400 flex items-center justify-center">
              <Mic2 className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-base">
              {uiLang === 'vi' ? 'Luyện Phát Âm & Shadowing' : 'Speaking & Shadowing Hub'}
            </h3>
            <p className="text-xs text-zinc-500">
              {uiLang === 'vi'
                ? 'Chọn nhanh tình huống để chấm điểm thanh điệu F0 và đóng vai hội thoại.'
                : 'Pick daily scenarios to practice tone curves and duet roleplay.'}
            </p>
          </Link>

          <Link
            href="/videos/coaching"
            className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 hover:border-durian-500 transition space-y-2"
          >
            <div className="w-10 h-10 rounded-xl bg-musang-100 dark:bg-zinc-800 text-amber-700 dark:text-musang-400 flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-base">
              {uiLang === 'vi' ? 'Hội Thoại AI Coaching 1-1' : '1-on-1 AI Speaking Coach'}
            </h3>
            <p className="text-xs text-zinc-500">
              {uiLang === 'vi'
                ? 'Nói chuyện trực tiếp với gia sư AI bằng giọng nói, sửa ngữ pháp tức thì.'
                : 'Converse directly with your AI Mandarin coach with instant feedback.'}
            </p>
          </Link>

          <Link
            href="/videos/pronunciation"
            className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 hover:border-durian-500 transition space-y-2"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-zinc-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-base">
              {uiLang === 'vi' ? 'Khóa Học Pinyin & 4 Thanh Điệu' : 'Pinyin & Tone Mastery Course'}
            </h3>
            <p className="text-xs text-zinc-500">
              {uiLang === 'vi'
                ? 'Bảng Thanh mẫu, Vận mẫu, 4 thanh điệu và quy tắc Biến điệu thanh 3.'
                : 'Interactive Mandarin Initials, Finals, 4 Tones, and Tone Sandhi lab.'}
            </p>
          </Link>
        </div>

        {/* Recommended Videos for Current HSK */}
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 p-5 space-y-3">
          <h2 className="font-extrabold text-base flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-durian-600" />
            <span>
              {uiLang === 'vi' ? 'Bài học đề xuất cho lộ trình của bạn' : 'Recommended Lessons'}
            </span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {videos.slice(0, 3).map((v) => (
              <Link
                key={v.id}
                href={`/videos/start/${v.id}`}
                className="p-3 rounded-xl bg-durian-50/60 dark:bg-zinc-800/70 border border-durian-200 dark:border-zinc-700 flex items-center justify-between gap-3 hover:bg-durian-100/70 transition"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-musang-300 text-durian-950">
                    {v.hskBadge}
                  </span>
                  <div className="font-bold text-sm font-chinese truncate mt-1">{v.titleZh}</div>
                  <div className="text-xs text-zinc-500 truncate">
                    {uiLang === 'vi' ? v.titleVi : v.titleEn}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-durian-600 shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

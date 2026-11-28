'use client';

import React from 'react';
import Link from 'next/link';
import { Mic2, Users, Headphones, ArrowRight, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAppStore } from '@/store/useAppStore';

export default function SpeakingHubPage() {
  const { uiLang, videos, shadowingHistory } = useAppStore();

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="rounded-3xl bg-gradient-to-r from-durian-900 to-durian-700 text-white p-6 space-y-2 shadow-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-musang-400/20 text-musang-300 text-xs font-extrabold">
            <Mic2 className="w-3.5 h-3.5" />
            <span>SPEAKING & SHADOWING ARENA</span>
          </div>
          <h1 className="text-2xl font-extrabold">
            {uiLang === 'vi'
              ? 'Phòng Luyện Nói, Shadowing & Đóng Vai Hội Thoại'
              : 'Mandarin Speaking, Shadowing & Roleplay Arena'}
          </h1>
          <p className="text-xs sm:text-sm text-durian-100 max-w-2xl">
            {uiLang === 'vi'
              ? 'Chọn bài học bên dưới để bước thẳng vào chế độ Chấm điểm phát âm từng chữ Hán (F0 Tone DTW) hoặc Đóng vai nhân vật A/B.'
              : 'Jump directly into character-level F0 Tone DTW pronunciation scoring or interactive Roleplay Duet.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {videos.map((v) => {
            const scoredLines = v.subtitles.filter(
              (s) => shadowingHistory[`${v.id}_${s.index}`]
            ).length;

            return (
              <div
                key={v.id}
                className="rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={v.thumbnailUrl}
                    alt={v.titleZh}
                    className="w-28 h-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-musang-400 text-durian-950">
                        {v.hskBadge}
                      </span>
                      <span className="text-xs font-semibold text-zinc-500">
                        {v.subtitles.length} câu thoại
                      </span>
                      {scoredLines > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          Đã chấm {scoredLines} câu
                        </span>
                      )}
                    </div>
                    <h3 className="font-extrabold text-base font-chinese truncate">{v.titleZh}</h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                      {uiLang === 'vi' ? v.titleVi : v.titleEn}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-durian-100 dark:border-zinc-800">
                  <Link
                    href={`/videos/start/${v.id}?t=shadowing`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-durian-600 hover:bg-durian-700 text-white text-xs font-extrabold transition"
                  >
                    <Headphones className="w-3.5 h-3.5" />
                    Shadowing F0
                  </Link>
                  <Link
                    href={`/videos/start/${v.id}?t=pronunciation`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-musang-200 hover:bg-musang-300 text-durian-950 text-xs font-extrabold transition"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {uiLang === 'vi' ? 'Chấm phát âm' : 'Pronunciation'}
                  </Link>
                  <Link
                    href={`/videos/start/${v.id}?t=roleplay`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-durian-50 dark:bg-zinc-800 hover:bg-durian-100 text-durian-800 dark:text-durian-200 border border-durian-200 dark:border-zinc-700 text-xs font-bold transition ml-auto"
                  >
                    <Users className="w-3.5 h-3.5" />
                    {uiLang === 'vi' ? 'Đóng vai A/B' : 'Roleplay Duet'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}

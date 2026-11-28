'use client';

import React from 'react';
import Link from 'next/link';
import { FolderHeart, Play, PlusCircle, Headphones } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAppStore } from '@/store/useAppStore';

export default function MyVideosPage() {
  const { uiLang, videos } = useAppStore();

  const myImportedVideos = videos.filter(
    (v) => v.id.startsWith('yt-') || v.id.startsWith('custom-') || v.uploader === 'Bạn học Sầu Riêng'
  );

  const listToDisplay = myImportedVideos.length > 0 ? myImportedVideos : videos;

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold text-durian-600">
              <FolderHeart className="w-4 h-4" />
              <span>MY VIDEOS & CUSTOM IMPORTS</span>
            </div>
            <h1 className="text-2xl font-extrabold">
              {uiLang === 'vi'
                ? 'Video Của Tôi (Đã Nhập Từ YouTube / MP4)'
                : 'My Imported & Saved Videos'}
            </h1>
          </div>

          <Link
            href="/videos"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-durian-600 hover:bg-durian-700 text-white text-xs font-extrabold shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            {uiLang === 'vi' ? 'Thêm video YouTube / MP4 mới' : 'Import New Video'}
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {listToDisplay.map((v) => (
            <Link
              key={v.id}
              href={`/videos/start/${v.id}`}
              className="group rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 overflow-hidden shadow-sm hover:shadow-lg transition flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 bg-zinc-900">
                  <img
                    src={v.thumbnailUrl}
                    alt={v.titleZh}
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-lg text-xs font-extrabold bg-musang-400 text-durian-950">
                    {v.hskBadge}
                  </span>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition bg-black/30">
                    <div className="w-11 h-11 rounded-full bg-durian-600 text-white flex items-center justify-center">
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </div>
                  </div>
                </div>
                <div className="p-4 space-y-1">
                  <h3 className="font-extrabold text-sm font-chinese line-clamp-1">{v.titleZh}</h3>
                  <p className="text-xs text-zinc-500 line-clamp-2">
                    {uiLang === 'vi' ? v.titleVi : v.titleEn}
                  </p>
                </div>
              </div>
              <div className="px-4 pb-3 pt-2 border-t border-durian-100 dark:border-zinc-800 flex items-center justify-between text-[11px] text-zinc-500">
                <span className="inline-flex items-center gap-1">
                  <Headphones className="w-3.5 h-3.5 text-durian-600" />
                  {v.subtitles.length} câu phụ đề
                </span>
                <span>{v.durationLabel}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Youtube,
  Upload,
  Sparkles,
  Headphones,
  Play,
  SlidersHorizontal,
  Flame,
  BookOpen,
  Compass,
  Zap,
  PlusCircle,
  CheckCircle2
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { DurianLogo } from '@/components/DurianLogo';
import { useAppStore } from '@/store/useAppStore';
import { HSK_LEVELS, PLAYLISTS_DATA, VIDEO_CATEGORIES } from '@/lib/seed-data';
import { buildCustomVideoLesson } from '@/lib/custom-video-builder';
import { HskLevel } from '@/types/lesson';

export default function VideosDirectoryPage() {
  const router = useRouter();
  const { uiLang, scriptMode, videos, addCustomVideo } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [directoryTab, setDirectoryTab] = useState<'library' | 'explore' | 'shorts'>('library');
  const [importTab, setImportTab] = useState<'youtube' | 'upload' | 'studio'>('youtube');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedHsk, setSelectedHsk] = useState<string>('ALL');

  // Custom Video Import Form State
  const [importUrl, setImportUrl] = useState('');
  const [importHsk, setImportHsk] = useState<HskLevel>('HSK2');
  const [importTranscript, setImportTranscript] = useState('');
  const [showTranscriptBox, setShowTranscriptBox] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importStatusMsg, setImportStatusMsg] = useState('');

  const handleCreateCustomVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importUrl.trim() && !importTranscript.trim()) return;
    setIsImporting(true);
    setImportStatusMsg(
      uiLang === 'vi'
        ? 'Đang trích xuất dữ liệu YouTube & tách từ Pinyin + đường cong thanh điệu F0...'
        : 'Extracting YouTube captions/audio & generating segmented Pinyin...'
    );

    try {
      const geminiKey =
        typeof window !== 'undefined'
          ? window.localStorage.getItem('liulian_gemini_key') || ''
          : '';
      const res = await fetch('/api/youtube-import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(geminiKey ? { 'x-gemini-key': geminiKey } : {})
        },
        body: JSON.stringify({
          url: importUrl.trim() || '榴莲中文自选视频',
          hskLevel: importHsk,
          category: selectedCategory === 'All' ? 'Beginner' : selectedCategory,
          rawTranscriptZh: importTranscript
        })
      });

      const data = await res.json();
      if (data?.ok && data.lesson) {
        await addCustomVideo(data.lesson);
        setImportUrl('');
        setImportTranscript('');
        router.push(`/videos/start/${data.lesson.id}`);
        return;
      }

      // If Vercel cloud IP was blocked by YouTube, try local yt-dlp worker bridge at localhost:3005 automatically!
      if (typeof window !== 'undefined' && !window.location.hostname.includes('localhost')) {
        try {
          setImportStatusMsg(
            uiLang === 'vi'
              ? 'YouTube chặn IP đám mây — đang tự động kết nối Worker yt-dlp tại localhost:3005 để bóc tách âm thanh thật...'
              : 'Trying local yt-dlp worker bridge at localhost:3005...'
          );
          const localRes = await fetch('http://localhost:3005/api/youtube-import', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(geminiKey ? { 'x-gemini-key': geminiKey } : {})
            },
            body: JSON.stringify({
              url: importUrl.trim() || '榴莲中文自选视频',
              hskLevel: importHsk,
              category: selectedCategory === 'All' ? 'Beginner' : selectedCategory,
              rawTranscriptZh: importTranscript
            })
          });
          const localData = await localRes.json();
          if (localData?.ok && localData.lesson) {
            await addCustomVideo(localData.lesson);
            setImportUrl('');
            setImportTranscript('');
            router.push(`/videos/start/${localData.lesson.id}`);
            return;
          }
        } catch {
          // localhost:3005 not running, show helpful message below
        }
      }

      if (data?.error) {
        setImportStatusMsg(data.error);
        return;
      }
    } catch {
      setImportStatusMsg(
        uiLang === 'vi'
          ? 'Không thể kết nối máy chủ bóc tách video. Vui lòng thử lại hoặc tải file .mp4/.mp3.'
          : 'Failed to extract video subtitles. Please try again or upload an .mp4/.mp3 file.'
      );
      return;
    } finally {
      setIsImporting(false);
    }
  };

  const handleUploadMediaFileForAsr = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsImporting(true);
    setImportStatusMsg(
      uiLang === 'vi'
        ? `Đang nhận diện giọng nói AI (ASR) từ file "${file.name}" (không cần phụ đề gốc)...`
        : `Running AI Speech Recognition (ASR) on "${file.name}"...`
    );

    try {
      const groqKey =
        typeof window !== 'undefined'
          ? window.localStorage.getItem('liulian_groq_key') || ''
          : '';
      const geminiKey =
        typeof window !== 'undefined'
          ? window.localStorage.getItem('liulian_gemini_key') || ''
          : '';
      const fd = new FormData();
      fd.append('file', file);
      fd.append('hskLevel', importHsk);

      const res = await fetch('/api/transcribe-audio', {
        method: 'POST',
        headers: {
          ...(groqKey ? { 'x-groq-key': groqKey } : {}),
          ...(geminiKey ? { 'x-gemini-key': geminiKey } : {})
        },
        body: fd
      });
      const data = await res.json();
      const localBlobUrl = URL.createObjectURL(file);

      const baseLesson = buildCustomVideoLesson({
        urlOrTitle: file.name.replace(/\.[^.]+$/, ''),
        customTitle: file.name.replace(/\.[^.]+$/, ''),
        hskLevel: importHsk,
        category: 'Podcast'
      });

      baseLesson.videoUrl = localBlobUrl;
      baseLesson.youtubeId = undefined;
      if (data?.ok && Array.isArray(data.subtitles) && data.subtitles.length > 0) {
        baseLesson.subtitles = data.subtitles;
      }

      await addCustomVideo(baseLesson);
      router.push(`/videos/start/${baseLesson.id}`);
    } finally {
      setIsImporting(false);
    }
  };

  const filteredVideos = useMemo(() => {
    return videos.filter((v) => {
      if (directoryTab === 'shorts' && v.tabSection !== 'shorts') return false;
      if (directoryTab === 'explore' && v.tabSection === 'shorts') return false;
      if (selectedHsk !== 'ALL' && v.hskLevel !== selectedHsk) return false;
      if (
        selectedCategory !== 'All' &&
        v.category.toLowerCase() !== selectedCategory.toLowerCase() &&
        !v.tags.some((t) => t.toLowerCase() === selectedCategory.toLowerCase())
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          v.titleZh.toLowerCase().includes(q) ||
          v.titlePinyin.toLowerCase().includes(q) ||
          v.titleVi.toLowerCase().includes(q) ||
          v.titleEn.toLowerCase().includes(q) ||
          v.hskLevel.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [videos, directoryTab, selectedHsk, selectedCategory, searchQuery]);

  return (
    <AppShell searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8">
        {/* Top Directory Sub-Navigation: Library / Explore / Shorts */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDirectoryTab('library')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition ${
                directoryTab === 'library'
                  ? 'bg-durian-600 text-white shadow-sm'
                  : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-durian-200 dark:border-zinc-800 hover:bg-durian-50'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              {uiLang === 'vi' ? 'Thư viện HSK (Library)' : 'Library'}
            </button>
            <button
              onClick={() => setDirectoryTab('explore')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition ${
                directoryTab === 'explore'
                  ? 'bg-durian-600 text-white shadow-sm'
                  : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-durian-200 dark:border-zinc-800 hover:bg-durian-50'
              }`}
            >
              <Compass className="w-4 h-4" />
              {uiLang === 'vi' ? 'Khám phá (Explore)' : 'Explore'}
            </button>
            <button
              onClick={() => setDirectoryTab('shorts')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition ${
                directoryTab === 'shorts'
                  ? 'bg-durian-600 text-white shadow-sm'
                  : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-durian-200 dark:border-zinc-800 hover:bg-durian-50'
              }`}
            >
              <Zap className="w-4 h-4 text-musang-500" />
              {uiLang === 'vi' ? 'Video Ngắn (Shorts)' : 'Shorts'}
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-durian-700 dark:text-durian-300">
            <CheckCircle2 className="w-4 h-4 text-durian-600" />
            <span>
              {uiLang === 'vi'
                ? 'Tối ưu sâu cho Tiếng Trung HSK 1–6 • Chấm điểm Thanh điệu F0 & Phoneme'
                : 'Optimized for Mandarin HSK 1–6 • F0 Tone Contour & Phoneme Scoring'}
            </span>
          </div>
        </div>

        {/* Custom Video Import Banner (Youtube / Upload / Studio) */}
        <section className="rounded-3xl bg-gradient-to-br from-durian-900 via-durian-800 to-[#253414] text-white p-6 sm:p-7 shadow-xl border border-durian-700/60 relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-musang-400/20 border border-musang-400/40 text-musang-300 text-xs font-extrabold">
                <DurianLogo size={32} />
                <span className="tracking-wider">LIULIAN AI VIDEO STUDIO</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {uiLang === 'vi'
                  ? 'Biến mọi video tiếng Trung yêu thích thành bài học HSK'
                  : 'Turn every favorite Chinese video into an interactive HSK lesson'}
              </h1>
              <p className="text-xs sm:text-sm text-durian-100/90 leading-relaxed">
                {uiLang === 'vi'
                  ? 'Tự động tách từ chữ Hán, gán Pinyin chuẩn ngữ cảnh, vẽ đồ thị đường cong thanh điệu F0, tạo bài tập Chép chính tả, Mindmap và Đóng vai hội thoại.'
                  : 'Automatic Chinese word segmentation, contextual Pinyin, F0 pitch tone curve, Dictation, Mindmap, and AI Roleplay.'}
              </p>
            </div>

            {/* Import Tabs Card */}
            <div className="w-full lg:max-w-xl bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 space-y-3">
              <div className="flex items-center gap-1.5 border-b border-white/10 pb-2.5">
                <button
                  type="button"
                  onClick={() => setImportTab('youtube')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    importTab === 'youtube'
                      ? 'bg-musang-400 text-durian-950'
                      : 'text-durian-100 hover:bg-white/10'
                  }`}
                >
                  <Youtube className="w-3.5 h-3.5" />
                  YouTube / Bilibili
                </button>
                <button
                  type="button"
                  onClick={() => setImportTab('upload')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    importTab === 'upload'
                      ? 'bg-musang-400 text-durian-950'
                      : 'text-durian-100 hover:bg-white/10'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  {uiLang === 'vi' ? 'Tải file (.mp4/.mp3)' : 'Upload (.mp4/.mp3)'}
                </button>
                <button
                  type="button"
                  onClick={() => setImportTab('studio')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    importTab === 'studio'
                      ? 'bg-musang-400 text-durian-950'
                      : 'text-durian-100 hover:bg-white/10'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Script Studio
                </button>
              </div>

              <form onSubmit={handleCreateCustomVideo} className="space-y-2.5">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={importUrl}
                    onChange={(e) => setImportUrl(e.target.value)}
                    placeholder={
                      importTab === 'youtube'
                        ? uiLang === 'vi'
                          ? 'Dán link YouTube/TikTok hoặc nhập tiêu đề bài học tiếng Trung...'
                          : 'Paste a YouTube/TikTok link or enter a Chinese lesson title...'
                        : uiLang === 'vi'
                        ? 'Nhập tên video hoặc dán kịch bản tiếng Trung...'
                        : 'Enter video title or Chinese script...'
                    }
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/95 text-zinc-900 placeholder-zinc-400 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-musang-400"
                  />
                  <select
                    value={importHsk}
                    onChange={(e) => setImportHsk(e.target.value as HskLevel)}
                    aria-label="Import HSK level"
                    className="px-3 py-2.5 rounded-xl bg-durian-950/80 border border-white/20 text-xs font-bold text-musang-300"
                  >
                    <option value="HSK1">HSK 1</option>
                    <option value="HSK2">HSK 2</option>
                    <option value="HSK3">HSK 3</option>
                    <option value="HSK4">HSK 4</option>
                    <option value="HSK5">HSK 5</option>
                    <option value="HSK6">HSK 6</option>
                  </select>
                  <button
                    type="submit"
                    disabled={isImporting}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-musang-400 hover:bg-musang-300 disabled:opacity-60 text-durian-950 text-xs font-extrabold shadow-md transition shrink-0"
                  >
                    <PlusCircle className="w-4 h-4" />
                    {isImporting
                      ? uiLang === 'vi'
                        ? 'Đang bóc tách AI...'
                        : 'Extracting...'
                      : uiLang === 'vi'
                      ? 'Tạo bài học'
                      : 'Create video'}
                  </button>
                </div>

                {importTab === 'upload' && (
                  <div className="p-3 rounded-xl bg-white/10 border border-dashed border-musang-300/60 flex items-center justify-between gap-3">
                    <span className="text-xs text-durian-100">
                      {uiLang === 'vi'
                        ? 'Chọn file .mp4 / .mp3 (kể cả video KHÔNG có phụ đề, AI ASR sẽ tự nghe và tạo sub):'
                        : 'Select .mp4 / .mp3 file (AI ASR will transcribe raw audio even without subtitles):'}
                    </span>
                    <label className="px-3 py-1.5 rounded-lg bg-musang-400 text-durian-950 text-xs font-extrabold cursor-pointer shrink-0">
                      {uiLang === 'vi' ? 'Chọn File Video/Audio' : 'Choose File'}
                      <input
                        type="file"
                        accept="video/*,audio/*"
                        onChange={handleUploadMediaFileForAsr}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}

                {importStatusMsg && (
                  <p className="text-xs font-bold text-musang-300 animate-pulse">
                    {importStatusMsg}
                  </p>
                )}

                <div className="flex items-center justify-between text-[11px] text-durian-200">
                  <span>
                    {uiLang === 'vi'
                      ? 'Ngôn ngữ: Tiếng Trung (ZH-CN) • Phụ đề: AI tách từ + Pinyin tự động'
                      : 'Language: Chinese (ZH-CN) • Subtitles: AI Word Segmentation + Pinyin'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowTranscriptBox(!showTranscriptBox)}
                    className="underline text-musang-300 font-semibold"
                  >
                    {showTranscriptBox
                      ? uiLang === 'vi'
                        ? 'Ẩn ô nhập chữ Hán'
                        : 'Hide custom transcript'
                      : uiLang === 'vi'
                      ? '+ Dán lời thoại chữ Hán tùy chọn'
                      : '+ Paste custom Chinese lines'}
                  </button>
                </div>

                {showTranscriptBox && (
                  <textarea
                    rows={2}
                    value={importTranscript}
                    onChange={(e) => setImportTranscript(e.target.value)}
                    placeholder="Mỗi dòng 1 câu chữ Hán (VD: 欢迎来到榴莲中文课堂，今天我们一起练习发音。)"
                    className="w-full p-2.5 rounded-xl bg-white/95 text-zinc-900 text-xs font-chinese"
                  />
                )}
              </form>
            </div>
          </div>
        </section>

        {/* HSK 1-6 Level Filter Bar & 13 Category Pills */}
        <section className="space-y-3">
          {/* HSK Level Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-500 dark:text-zinc-400 mr-1 shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5 text-durian-600" />
              <span>{uiLang === 'vi' ? 'Cấp độ HSK:' : 'HSK Level:'}</span>
            </div>
            {HSK_LEVELS.map((lvl) => (
              <button
                key={lvl}
                onClick={() => setSelectedHsk(lvl)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition shrink-0 ${
                  selectedHsk === lvl
                    ? 'bg-musang-400 text-durian-950 shadow-sm'
                    : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-durian-200 dark:border-zinc-800 hover:bg-durian-50'
                }`}
              >
                {lvl === 'ALL' ? (uiLang === 'vi' ? 'Tất cả HSK 1–6' : 'All HSK 1–6') : lvl}
              </button>
            ))}
          </div>

          {/* 13 Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {VIDEO_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-durian-600 text-white'
                    : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-durian-100 dark:border-zinc-800 hover:bg-durian-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Curated Playlists Carousel (Shown on Library tab) */}
        {directoryTab === 'library' && selectedHsk === 'ALL' && !searchQuery && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-durian-950 dark:text-white flex items-center gap-2">
                <span>{uiLang === 'vi' ? 'Lộ Trình & Playlist Tuyển Chọn' : 'Curated HSK Playlists'}</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-durian-100 dark:bg-zinc-800 text-durian-700 dark:text-durian-300">
                  {PLAYLISTS_DATA.length}
                </span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {PLAYLISTS_DATA.map((pl) => (
                <div
                  key={pl.id}
                  onClick={() => setSelectedCategory(pl.tag)}
                  className="group cursor-pointer rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200/80 dark:border-zinc-800 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
                >
                  <div className="relative h-40 overflow-hidden">
                    <img
                      src={pl.thumbnail}
                      alt={pl.titleVi}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-musang-400 text-durian-950 shadow">
                      {pl.hskBadge}
                    </span>
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-bold">
                      <span className="inline-flex items-center gap-1">
                        <Headphones className="w-3.5 h-3.5 text-musang-400" />
                        {pl.learners}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-black/60">
                        {pl.videosCount} videos
                      </span>
                    </div>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <h3 className="font-bold text-sm text-zinc-900 dark:text-white group-hover:text-durian-600 transition">
                      {uiLang === 'vi' ? pl.titleVi : pl.titleEn}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                      {uiLang === 'vi' ? pl.descriptionVi : pl.descriptionEn}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Main Video Cards Grid (Trending & HSK Shelves) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-durian-950 dark:text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-musang-500 fill-musang-400" />
              <span>
                {uiLang === 'vi'
                  ? 'Bài Học Video Tương Tác (Tách Từ Pinyin + Chấm Điểm Shadowing)'
                  : 'Interactive Video Lessons (Segmented Pinyin + Shadowing Scoring)'}
              </span>
            </h2>
            <span className="text-xs font-semibold text-zinc-500">
              {filteredVideos.length} {uiLang === 'vi' ? 'bài học' : 'lessons'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVideos.map((video) => (
              <Link
                key={video.id}
                href={`/videos/start/${video.id}`}
                className="group rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200/80 dark:border-zinc-800 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition flex flex-col justify-between"
              >
                <div>
                  {/* Card Thumbnail with Badges */}
                  <div className="relative h-48 overflow-hidden bg-zinc-900">
                    <img
                      src={video.thumbnailUrl}
                      alt={video.titleZh}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                    {/* Top-left HSK Level Badge */}
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-xs font-extrabold bg-musang-400 text-durian-950 shadow">
                      {video.hskBadge}
                    </span>

                    {/* Center Play Hover Icon */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                      <div className="w-12 h-12 rounded-full bg-durian-600/95 text-white flex items-center justify-center shadow-lg">
                        <Play className="w-5 h-5 fill-white ml-0.5" />
                      </div>
                    </div>

                    {/* Bottom-left Learner Count */}
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-sm text-white text-xs font-bold">
                      <Headphones className="w-3.5 h-3.5 text-musang-400" />
                      {video.learnersCount}
                    </span>

                    {/* Bottom-right Duration */}
                    <span className="absolute bottom-3 right-3 px-2 py-1 rounded-lg bg-black/75 text-white text-xs font-mono font-bold">
                      {video.durationLabel}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 space-y-2">
                    <p className="text-[11px] font-semibold text-durian-600 dark:text-musang-400 truncate">
                      {video.titlePinyin}
                    </p>
                    <h3 className="font-extrabold text-base font-chinese text-zinc-900 dark:text-white group-hover:text-durian-600 transition line-clamp-1">
                      {scriptMode === 'simplified' ? video.titleZh : video.titleTraditional}
                    </h3>
                    <p className="text-xs font-medium text-zinc-600 dark:text-zinc-300 line-clamp-2">
                      {uiLang === 'vi' ? video.titleVi : video.titleEn}
                    </p>
                  </div>
                </div>

                {/* Card Footer: Tags & Relative Age */}
                <div className="px-4 pb-4 pt-2 border-t border-durian-100/70 dark:border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-500">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-durian-50 dark:bg-zinc-800 text-durian-700 dark:text-durian-300 font-bold">
                      {video.category}
                    </span>
                    <span>• {video.subtitles.length} câu</span>
                  </div>
                  <span>{video.createdAgo}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

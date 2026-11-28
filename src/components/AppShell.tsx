'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Video,
  Mic2,
  Bot,
  GraduationCap,
  FolderHeart,
  BookMarked,
  Search,
  Flame,
  Moon,
  Sun,
  Database,
  Crown,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Volume2,
  X,
  Menu
} from 'lucide-react';
import { DurianLogo } from './DurianLogo';
import { SupabaseConfigModal } from './SupabaseConfigModal';
import { useAppStore } from '@/store/useAppStore';
import { HskLevel } from '@/types/lesson';

interface AppShellProps {
  children: React.ReactNode;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

export function AppShell({ children, searchQuery = '', onSearchChange }: AppShellProps) {
  const pathname = usePathname();
  const isStudyDetailPage = pathname?.startsWith('/videos/start/');
  const {
    uiLang,
    setUiLang,
    scriptMode,
    setScriptMode,
    darkMode,
    toggleDarkMode,
    sidebarCollapsed,
    toggleSidebar,
    targetHsk,
    setTargetHsk,
    streakDays,
    supabaseConnected,
    savedWords,
    toggleSaveWord,
    syncFromSupabase
  } = useAppStore();

  const [supabaseModalOpen, setSupabaseModalOpen] = useState(false);
  const [vocabDrawerOpen, setVocabDrawerOpen] = useState(false);
  const [coroAiOpen, setCoroAiOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);

  useEffect(() => {
    syncFromSupabase();
  }, [syncFromSupabase]);

  const speakChinese = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-CN';
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  };

  const handleQuickLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;
    const q = aiQuery.trim();
    setAiAnswer(
      uiLang === 'vi'
        ? `LIULIAN AI: Cụm "${q}" trong tiếng Trung thường dùng ở giao tiếp HSK 2-4. Lưu ý giữ thanh 1 cao phẳng (55) và hạ dứt khoát ở thanh 4 (51). Bấm biểu tượng loa để nghe phát âm mẫu.`
        : `LIULIAN AI: "${q}" is commonly used in HSK 2-4 Mandarin conversation. Keep Tone 1 high-flat (55) and drop sharply on Tone 4 (51).`
    );
  };

  const navItems = [
    {
      id: 'home',
      href: '/videos/dashboard',
      icon: Home,
      labelVi: 'Tổng quan',
      labelEn: 'Home'
    },
    {
      id: 'videos',
      href: '/videos',
      icon: Video,
      labelVi: 'Kho Video HSK',
      labelEn: 'Video list'
    },
    {
      id: 'speaking',
      href: '/videos/speaking',
      icon: Mic2,
      labelVi: 'Luyện Phát Âm',
      labelEn: 'Speaking'
    },
    {
      id: 'coaching',
      href: '/videos/coaching',
      icon: Bot,
      labelVi: 'Hội Thoại AI',
      labelEn: 'AI Coaching'
    },
    {
      id: 'courses',
      href: '/videos/pronunciation',
      icon: GraduationCap,
      labelVi: 'Thanh Điệu & Pinyin',
      labelEn: 'Courses'
    },
    {
      id: 'my-videos',
      href: '/videos/my-videos',
      icon: FolderHeart,
      labelVi: 'Video Của Tôi',
      labelEn: 'My Videos'
    }
  ];

  return (
    <div className="min-h-screen flex bg-[#F8FAF2] dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      {/* Left Collapsible Sidebar (Desktop & Tablet md+) */}
      <aside
        className={`hidden md:flex ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        } shrink-0 bg-white dark:bg-zinc-900 border-r border-durian-200/80 dark:border-zinc-800 flex-col justify-between transition-all duration-200 sticky top-0 h-screen z-30`}
      >
        <div>
          {/* Brand Logo Header */}
          <div className="h-20 px-4 flex items-center justify-between border-b border-durian-100 dark:border-zinc-800">
            <Link href="/videos" className="flex items-center gap-3 overflow-hidden">
              <DurianLogo size={sidebarCollapsed ? 48 : 54} />
              {!sidebarCollapsed && (
                <div className="leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="font-black text-xl tracking-wider text-durian-900 dark:text-durian-200">
                      LIULIAN
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                    Durian Chinese Studio
                  </p>
                </div>
              )}
            </Link>
            <button
              onClick={toggleSidebar}
              className="p-1.5 rounded-lg hover:bg-durian-50 dark:hover:bg-zinc-800 text-zinc-500"
              aria-label="Toggle sidebar"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Streak & Target HSK Level Selector */}
          <div className="p-3 space-y-2 border-b border-durian-100 dark:border-zinc-800">
            <div
              className={`flex items-center ${
                sidebarCollapsed ? 'justify-center' : 'justify-between'
              } px-3 py-2 rounded-xl bg-gradient-to-r from-musang-100 to-durian-100 dark:from-zinc-800 dark:to-zinc-800/70`}
            >
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />
                {!sidebarCollapsed && (
                  <span className="text-xs font-bold text-durian-950 dark:text-musang-300">
                    {streakDays} {uiLang === 'vi' ? 'ngày liên tiếp' : 'Day Streak'}
                  </span>
                )}
              </div>
              {!sidebarCollapsed && (
                <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-white/80 dark:bg-zinc-900 text-durian-700 dark:text-durian-300">
                  CN 🇨🇳
                </span>
              )}
            </div>

            {!sidebarCollapsed && (
              <div className="flex items-center justify-between gap-2 px-1 pt-1">
                <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                  {uiLang === 'vi' ? 'Mục tiêu:' : 'Target:'}
                </span>
                <select
                  value={targetHsk}
                  onChange={(e) => setTargetHsk(e.target.value as HskLevel)}
                  aria-label="Target HSK Level"
                  className="text-xs font-bold px-2.5 py-1 rounded-lg bg-durian-50 dark:bg-zinc-800 border border-durian-200 dark:border-zinc-700 text-durian-800 dark:text-durian-300"
                >
                  <option value="HSK1">HSK 1 (Sơ cấp 1)</option>
                  <option value="HSK2">HSK 2 (Sơ cấp 2)</option>
                  <option value="HSK3">HSK 3 (Trung cấp 1)</option>
                  <option value="HSK4">HSK 4 (Trung cấp 2)</option>
                  <option value="HSK5">HSK 5 (Cao cấp 1)</option>
                  <option value="HSK6">HSK 6 (Cao cấp 2)</option>
                </select>
              </div>
            )}
          </div>

          {/* 7 Primary Nav Links */}
          <nav className="p-2.5 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`flex items-center ${
                    sidebarCollapsed ? 'justify-center px-2' : 'px-3.5'
                  } py-2.5 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? 'bg-durian-600 text-white shadow-sm'
                      : 'text-zinc-700 dark:text-zinc-300 hover:bg-durian-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!sidebarCollapsed && (
                    <span className="ml-3 truncate">
                      {uiLang === 'vi' ? item.labelVi : item.labelEn}
                    </span>
                  )}
                </Link>
              );
            })}

            {/* 7th Nav Link: Vocabulary Page + Quick Drawer */}
            <Link
              href="/videos/vocabulary"
              className={`w-full flex items-center ${
                sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-3.5'
              } py-2.5 rounded-xl text-sm font-semibold transition ${
                pathname === '/videos/vocabulary'
                  ? 'bg-durian-600 text-white shadow-sm'
                  : 'text-zinc-700 dark:text-zinc-300 hover:bg-durian-50 dark:hover:bg-zinc-800'
              }`}
            >
              <div className="flex items-center">
                <BookMarked className="w-4 h-4 shrink-0" />
                {!sidebarCollapsed && (
                  <span className="ml-3">
                    {uiLang === 'vi' ? 'Sổ Từ Vựng HSK' : 'Vocabulary'}
                  </span>
                )}
              </div>
              {!sidebarCollapsed && (
                <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-musang-200 text-durian-950">
                  {savedWords.length}
                </span>
              )}
            </Link>
          </nav>
        </div>

        {/* Bottom Sidebar Actions: Quick AI Lookup + Musang King Plus */}
        <div className="p-3 space-y-2 border-t border-durian-100 dark:border-zinc-800">
          <button
            onClick={() => setCoroAiOpen(true)}
            className={`w-full flex items-center ${
              sidebarCollapsed ? 'justify-center' : 'justify-start gap-2.5'
            } px-3 py-2.5 rounded-xl bg-durian-50 dark:bg-zinc-800 hover:bg-durian-100 text-xs font-bold text-durian-800 dark:text-durian-200 border border-durian-200 dark:border-zinc-700 transition`}
          >
            <Sparkles className="w-4 h-4 text-musang-500 shrink-0" />
            {!sidebarCollapsed && (
              <span>{uiLang === 'vi' ? 'Tra nhanh LIULIAN AI' : 'Quick lookup LIULIAN AI'}</span>
            )}
          </button>

          {!sidebarCollapsed && (
            <div className="p-3 rounded-xl bg-gradient-to-br from-durian-800 via-durian-900 to-zinc-900 text-white shadow-md">
              <div className="flex items-center gap-2 mb-1">
                <Crown className="w-4 h-4 text-musang-400" />
                <span className="text-xs font-extrabold tracking-wide text-musang-300">
                  MUSANG KING PLUS
                </span>
              </div>
              <p className="text-[11px] text-durian-100 leading-relaxed">
                {uiLang === 'vi'
                  ? 'Chấm điểm Phoneme + Thanh điệu F0 không giới hạn & Đóng vai AI.'
                  : 'Unlimited Phoneme + F0 Tone DTW scoring & AI Roleplay.'}
              </p>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Global Header Bar */}
        <header className="h-14 sm:h-16 px-3 sm:px-6 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-b border-durian-200/80 dark:border-zinc-800 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-20">
          {/* Mobile Hamburger + Compact Brand */}
          <div className="flex items-center gap-2 md:hidden shrink-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-xl bg-durian-50 dark:bg-zinc-800 border border-durian-200 dark:border-zinc-700 text-durian-800 dark:text-zinc-200"
              aria-label="Open mobile menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link href="/videos" className="flex items-center gap-1.5">
              <DurianLogo size={32} />
              <span className="font-black text-sm tracking-wider text-durian-900 dark:text-durian-200">
                LIULIAN
              </span>
            </Link>
          </div>

          {/* Global Search Input */}
          <div className="relative flex-1 max-w-md hidden sm:block">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder={
                uiLang === 'vi'
                  ? 'Tìm video HSK, chữ Hán, Pinyin hoặc chủ đề...'
                  : 'Search HSK videos, Hanzi, Pinyin, or topics...'
              }
              className="w-full pl-10 pr-8 py-2 rounded-xl bg-durian-50/70 dark:bg-zinc-800 border border-durian-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-durian-500"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange?.('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Simplified / Traditional Live Switcher */}
            <div className="inline-flex rounded-xl p-0.5 bg-durian-100 dark:bg-zinc-800 border border-durian-200 dark:border-zinc-700">
              <button
                onClick={() => setScriptMode('simplified')}
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition ${
                  scriptMode === 'simplified'
                    ? 'bg-durian-600 text-white shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
                title="Chữ Hán Giản thể (Simplified Chinese)"
              >
                简
              </button>
              <button
                onClick={() => setScriptMode('traditional')}
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition ${
                  scriptMode === 'traditional'
                    ? 'bg-durian-600 text-white shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
                title="Chữ Hán Phồn thể (Traditional Chinese)"
              >
                繁
              </button>
            </div>

            {/* UI Language VI / EN */}
            <div className="inline-flex rounded-xl p-0.5 bg-durian-100 dark:bg-zinc-800 border border-durian-200 dark:border-zinc-700">
              <button
                onClick={() => setUiLang('vi')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                  uiLang === 'vi'
                    ? 'bg-musang-400 text-durian-950 shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                VI
              </button>
              <button
                onClick={() => setUiLang('en')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                  uiLang === 'en'
                    ? 'bg-musang-400 text-durian-950 shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                EN
              </button>
            </div>

            {/* Supabase Connection Button */}
            <button
              onClick={() => setSupabaseModalOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                supabaseConnected
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                  : 'bg-white dark:bg-zinc-800 border-durian-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-durian-50'
              }`}
            >
              <Database className="w-3.5 h-3.5 text-durian-600 dark:text-musang-400" />
              <span className="hidden sm:inline">Supabase</span>
              <span
                className={`w-2 h-2 rounded-full ${
                  supabaseConnected ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-xl bg-durian-50 dark:bg-zinc-800 border border-durian-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-durian-100"
              aria-label="Toggle Dark Mode"
            >
              {darkMode ? <Sun className="w-4 h-4 text-musang-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className={`flex-1 ${isStudyDetailPage ? 'pb-20 md:pb-0' : 'pb-20 md:pb-0'}`}>{children}</main>
      </div>

      {/* Mobile Bottom Navigation Bar (hidden on /videos/start/[id] so Thumb Study Bar takes over) */}
      {!isStudyDetailPage && (
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-durian-200 dark:border-zinc-800 px-2 py-1.5 flex items-center justify-around">
        {[
          { href: '/videos/dashboard', icon: Home, label: 'Tổng quan' },
          { href: '/videos', icon: Video, label: 'Kho Video' },
          { href: '/videos/speaking', icon: Mic2, label: 'Luyện nói' },
          { href: '/videos/coaching', icon: Bot, label: 'AI Coach' },
          { href: '/videos/vocabulary', icon: BookMarked, label: 'Từ vựng' }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-bold transition ${
                active
                  ? 'text-durian-700 dark:text-musang-400 bg-durian-50 dark:bg-zinc-800'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
        </nav>
      )}

      {/* Mobile Slide-Out Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex bg-black/50 backdrop-blur-sm">
          <div className="w-72 max-w-[85vw] bg-white dark:bg-zinc-900 h-full shadow-2xl flex flex-col justify-between p-4 overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-durian-100 dark:border-zinc-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <DurianLogo size={42} />
                  <div>
                    <div className="font-black text-base text-durian-900 dark:text-durian-200">
                      LIULIAN
                    </div>
                    <div className="text-[11px] text-zinc-500">Durian Chinese Studio</div>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-durian-50 dark:hover:bg-zinc-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                        active
                          ? 'bg-durian-600 text-white'
                          : 'text-zinc-700 dark:text-zinc-300 hover:bg-durian-50 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{uiLang === 'vi' ? item.labelVi : item.labelEn}</span>
                    </Link>
                  );
                })}
                <Link
                  href="/videos/vocabulary"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                    pathname === '/videos/vocabulary'
                      ? 'bg-durian-600 text-white'
                      : 'text-zinc-700 dark:text-zinc-300 hover:bg-durian-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <BookMarked className="w-4 h-4" />
                    {uiLang === 'vi' ? 'Sổ Từ Vựng HSK' : 'Vocabulary'}
                  </span>
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-musang-200 text-durian-950">
                    {savedWords.length}
                  </span>
                </Link>
              </div>
            </div>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setCoroAiOpen(true);
              }}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-durian-50 dark:bg-zinc-800 text-xs font-bold text-durian-800 dark:text-durian-200 border border-durian-200 dark:border-zinc-700"
            >
              <Sparkles className="w-4 h-4 text-musang-500" />
              <span>{uiLang === 'vi' ? 'Tra nhanh LIULIAN AI' : 'Quick lookup LIULIAN AI'}</span>
            </button>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Saved Vocabulary Drawer */}
      {vocabDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 h-full shadow-2xl border-l border-durian-200 dark:border-zinc-800 flex flex-col">
            <div className="px-5 py-4 bg-durian-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookMarked className="w-5 h-5 text-musang-400" />
                <div>
                  <h3 className="font-bold text-sm">
                    {uiLang === 'vi' ? 'Sổ Từ Vựng HSK Đã Lưu' : 'Saved HSK Vocabulary'}
                  </h3>
                  <p className="text-[11px] text-durian-200">
                    {savedWords.length} {uiLang === 'vi' ? 'từ vựng (đồng bộ Supabase)' : 'words'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setVocabDrawerOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {savedWords.length === 0 ? (
                <p className="text-sm text-zinc-500 text-center py-12">
                  {uiLang === 'vi'
                    ? 'Chưa có từ vựng nào. Hãy bấm vào bất kỳ chữ Hán nào trong phụ đề video để lưu!'
                    : 'No saved words yet. Click any Chinese word in the video subtitles to save it!'}
                </p>
              ) : (
                savedWords.map((w) => (
                  <div
                    key={w.id}
                    className="p-3.5 rounded-xl bg-durian-50/70 dark:bg-zinc-800/80 border border-durian-200 dark:border-zinc-700 flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-extrabold font-chinese text-durian-900 dark:text-white">
                          {scriptMode === 'simplified' ? w.hanzi : w.traditional}
                        </span>
                        <span className="text-xs font-semibold text-durian-700 dark:text-musang-400">
                          [{w.pinyin}]
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-musang-200 text-durian-950">
                          {w.hsk}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-700 dark:text-zinc-300 mt-1">
                        {uiLang === 'vi' ? w.vi : w.en}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => speakChinese(w.hanzi)}
                        className="p-1.5 rounded-lg bg-white dark:bg-zinc-700 hover:bg-durian-100 text-durian-700 dark:text-durian-200"
                        title="Nghe phát âm"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          toggleSaveWord({
                            hanzi: w.hanzi,
                            traditional: w.traditional,
                            pinyin: w.pinyin,
                            tones: w.tones,
                            hsk: w.hsk,
                            vi: w.vi,
                            en: w.en
                          })
                        }
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600"
                        title="Xoá khỏi sổ"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Lookup with Liulián AI Modal */}
      {coroAiOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-durian-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <DurianLogo size={38} />
                <div>
                  <h3 className="font-bold text-sm">
                    {uiLang === 'vi'
                      ? 'Trợ lý Sầu Riêng LIULIAN AI'
                      : 'LIULIAN AI Mandarin Tutor'}
                  </h3>
                  <p className="text-[11px] text-durian-200">
                    {uiLang === 'vi'
                      ? 'Giải thích từ vựng, biến điệu thanh 3, phân biệt ngữ pháp HSK'
                      : 'Ask anything about Mandarin tones, grammar, or vocabulary'}
                  </p>
                </div>
              </div>
              <button onClick={() => setCoroAiOpen(false)} className="p-1 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <form onSubmit={handleQuickLookup} className="flex gap-2">
                <input
                  type="text"
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  placeholder={
                    uiLang === 'vi'
                      ? 'Nhập chữ Hán, Pinyin hoặc câu cần phân tích (VD: 又香又甜)...'
                      : 'Enter Hanzi, Pinyin, or grammar question...'
                  }
                  className="flex-1 px-3.5 py-2 rounded-xl border border-durian-200 dark:border-zinc-700 bg-durian-50/50 dark:bg-zinc-800 text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-durian-600 hover:bg-durian-700 text-white text-xs font-bold"
                >
                  {uiLang === 'vi' ? 'Phân tích' : 'Ask AI'}
                </button>
              </form>
              {aiAnswer && (
                <div className="p-4 rounded-xl bg-musang-50 dark:bg-zinc-800 border border-musang-300 dark:border-zinc-700 text-xs leading-relaxed space-y-2">
                  <p className="font-medium text-zinc-800 dark:text-zinc-200">{aiAnswer}</p>
                  <button
                    onClick={() => speakChinese(aiQuery)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-durian-600 text-white font-bold"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    {uiLang === 'vi' ? 'Nghe phát âm mẫu' : 'Listen TTS'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <SupabaseConfigModal open={supabaseModalOpen} onClose={() => setSupabaseModalOpen(false)} />
    </div>
  );
}

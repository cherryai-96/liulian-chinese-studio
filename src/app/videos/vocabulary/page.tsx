'use client';

import React, { useState, useMemo } from 'react';
import { BookMarked, Volume2, X, Layers, ChevronLeft, ChevronRight } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAppStore } from '@/store/useAppStore';

export default function VocabularyPage() {
  const { uiLang, scriptMode, savedWords, toggleSaveWord } = useAppStore();
  const [filterHsk, setFilterHsk] = useState('ALL');
  const [search, setSearch] = useState('');
  const [flashIdx, setFlashIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const filtered = useMemo(() => {
    return savedWords.filter((w) => {
      if (filterHsk !== 'ALL' && w.hsk !== filterHsk) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          w.hanzi.toLowerCase().includes(q) ||
          w.pinyin.toLowerCase().includes(q) ||
          w.vi.toLowerCase().includes(q) ||
          w.en.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [savedWords, filterHsk, search]);

  const speakZh = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    u.rate = 0.88;
    window.speechSynthesis.speak(u);
  };

  const activeCard = filtered[flashIdx % Math.max(1, filtered.length)];

  return (
    <AppShell searchQuery={search} onSearchChange={setSearch}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-extrabold text-durian-600">
              <BookMarked className="w-4 h-4" />
              <span>HSK VOCABULARY VAULT</span>
            </div>
            <h1 className="text-2xl font-extrabold">
              {uiLang === 'vi'
                ? `Sổ Từ Vựng HSK & Ôn Tập Flashcard (${savedWords.length} từ)`
                : `HSK Vocabulary & Flashcard Review (${savedWords.length} words)`}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {['ALL', 'HSK1', 'HSK2', 'HSK3', 'HSK4', 'HSK5', 'HSK6'].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setFilterHsk(lvl)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold ${
                  filterHsk === lvl
                    ? 'bg-musang-400 text-durian-950'
                    : 'bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Flashcard Review Deck */}
        {activeCard && (
          <div className="rounded-2xl bg-gradient-to-r from-musang-100 via-durian-50 to-musang-100 dark:from-zinc-900 dark:to-zinc-800 border border-musang-300 dark:border-zinc-700 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <button
              onClick={() => {
                setFlashIdx((i) => (i > 0 ? i - 1 : filtered.length - 1));
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-white dark:bg-zinc-900 text-xs font-bold shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            <div onClick={() => setFlipped(!flipped)} className="cursor-pointer text-center flex-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-durian-700 dark:text-musang-400">
                <Layers className="w-3.5 h-3.5" />
                <span>
                  Flashcard {flashIdx + 1}/{filtered.length} •{' '}
                  {uiLang === 'vi' ? 'Bấm để lật nghĩa' : 'Tap to flip'}
                </span>
              </div>
              <div className="text-4xl font-extrabold font-chinese text-durian-950 dark:text-white mt-2">
                {scriptMode === 'simplified' ? activeCard.hanzi : activeCard.traditional}
              </div>
              <div className="text-base font-bold text-durian-700 dark:text-musang-400 mt-1">
                [{activeCard.pinyin}] • {activeCard.hsk}
              </div>
              {flipped && (
                <p className="text-sm font-extrabold text-emerald-800 dark:text-emerald-300 mt-2">
                  {uiLang === 'vi' ? activeCard.vi : activeCard.en}
                </p>
              )}
            </div>

            <button
              onClick={() => {
                setFlashIdx((i) => (i + 1) % filtered.length);
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-durian-600 text-white text-xs font-bold shadow-sm"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Saved Words Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((w) => (
            <div
              key={w.id}
              className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 flex items-start justify-between gap-3 shadow-sm"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-extrabold font-chinese">
                    {scriptMode === 'simplified' ? w.hanzi : w.traditional}
                  </span>
                  <span className="text-xs font-bold text-durian-700 dark:text-musang-400">
                    [{w.pinyin}]
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-musang-200 text-durian-950">
                    {w.hsk}
                  </span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1.5">
                  {uiLang === 'vi' ? w.vi : w.en}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => speakZh(w.hanzi)}
                  className="p-2 rounded-xl bg-durian-50 dark:bg-zinc-800 text-durian-700 dark:text-durian-200"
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
                  className="p-2 rounded-xl text-zinc-400 hover:text-rose-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

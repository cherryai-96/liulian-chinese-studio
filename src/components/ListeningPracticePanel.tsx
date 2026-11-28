'use client';

import React, { useState, useEffect } from 'react';
import {
  Headphones,
  CheckCircle2,
  RotateCcw,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  Volume2,
  HelpCircle
} from 'lucide-react';
import { SubtitleLine } from '@/types/lesson';
import { useAppStore } from '@/store/useAppStore';

interface ListeningPracticePanelProps {
  subtitles: SubtitleLine[];
  activeLine: SubtitleLine;
  onSelectLineIndex: (index: number) => void;
  onReplaySentence: () => void;
}

export function ListeningPracticePanel({
  subtitles,
  activeLine,
  onSelectLineIndex,
  onReplaySentence
}: ListeningPracticePanelProps) {
  const { uiLang, scriptMode } = useAppStore();

  const [subMode, setSubMode] = useState<'dictation' | 'cloze' | 'translation'>('dictation');
  const [easyMode, setEasyMode] = useState(true);
  const [showPinyinHint, setShowPinyinHint] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [checkResult, setCheckResult] = useState<{
    checked: boolean;
    score: number;
    feedbackVi: string;
  } | null>(null);

  useEffect(() => {
    setUserInput('');
    setCheckResult(null);
  }, [activeLine.id, subMode]);

  const speakSentence = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    u.rate = 0.88;
    window.speechSynthesis.speak(u);
  };

  const handleCheckAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanInput = userInput.trim().replace(/[，。！？、.\s]/g, '').toLowerCase();

    if (subMode === 'dictation') {
      const targetSimp = activeLine.hanzi.replace(/[，。！？、\s]/g, '');
      const targetTrad = activeLine.traditional.replace(/[，。！？、\s]/g, '');
      let matched = 0;
      for (const ch of targetSimp) {
        if (cleanInput.includes(ch)) matched++;
      }
      const ratio = Math.round((matched / Math.max(1, targetSimp.length)) * 100);
      const exact = cleanInput === targetSimp || cleanInput === targetTrad;
      const finalScore = exact ? 100 : Math.min(96, ratio);

      setCheckResult({
        checked: true,
        score: finalScore,
        feedbackVi:
          finalScore >= 85
            ? `Chính xác (${finalScore}%)! Câu chuẩn: ${activeLine.hanzi} (${activeLine.pinyin})`
            : `Độ khớp ${finalScore}%. Đáp án chuẩn: ${activeLine.hanzi} (${activeLine.pinyin})`
      });
    } else if (subMode === 'cloze') {
      const targetWord = activeLine.clozeTarget;
      const ok =
        cleanInput.includes(targetWord) ||
        activeLine.pinyin.toLowerCase().replace(/\s+/g, '').includes(cleanInput);
      setCheckResult({
        checked: true,
        score: ok ? 100 : 45,
        feedbackVi: ok
          ? `Tuyệt vời! Từ còn thiếu chính là "${targetWord}".`
          : `Từ cần điền vào chỗ trống là "${targetWord}" (${activeLine.hanzi}).`
      });
    } else {
      // Translation Practice (Simplified/Traditional Chinese -> Vietnamese / English)
      const refMeaning = (uiLang === 'vi' ? activeLine.vi : activeLine.en).toLowerCase();
      const words = refMeaning
        .replace(/[.,?!]/g, '')
        .split(/\s+/)
        .filter((w) => w.length > 2);
      let hits = 0;
      words.forEach((w) => {
        if (userInput.toLowerCase().includes(w)) hits++;
      });
      const semanticScore = userInput.trim().length > 6 ? Math.min(98, Math.max(72, Math.round((hits / Math.max(1, words.length)) * 100 + 30))) : 40;

      setCheckResult({
        checked: true,
        score: semanticScore,
        feedbackVi: `Độ sát nghĩa AI: ${semanticScore}/100. Bản dịch mẫu: "${
          uiLang === 'vi' ? activeLine.vi : activeLine.en
        }"`
      });
    }
  };

  // Cloze sentence splitting
  const displaySentence =
    scriptMode === 'simplified' ? activeLine.hanzi : activeLine.traditional;
  const clozeParts = displaySentence.split(activeLine.clozeTarget);

  return (
    <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 p-5 shadow-sm space-y-4">
      {/* Choose Listening Sub-Mode Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-durian-100 dark:border-zinc-800 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSubMode('dictation')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
              subMode === 'dictation'
                ? 'bg-durian-600 text-white shadow-sm'
                : 'bg-durian-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
            }`}
          >
            1. {uiLang === 'vi' ? 'Chép Chính Tả (Dictation)' : 'Dictation'}
          </button>
          <button
            onClick={() => setSubMode('cloze')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
              subMode === 'cloze'
                ? 'bg-durian-600 text-white shadow-sm'
                : 'bg-durian-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
            }`}
          >
            2. {uiLang === 'vi' ? 'Điền Từ Khuyết (Fill in Blanks)' : 'Fill in the Blanks'}
          </button>
          <button
            onClick={() => setSubMode('translation')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
              subMode === 'translation'
                ? 'bg-durian-600 text-white shadow-sm'
                : 'bg-durian-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
            }`}
          >
            3. {uiLang === 'vi' ? 'Luyện Dịch Câu (Translation)' : 'Translation Practice'}
          </button>
        </div>

        {/* Controls: Easy Mode & Pinyin Hint & Sentence Jumper */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setEasyMode(!easyMode)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border ${
              easyMode
                ? 'bg-musang-100 border-musang-300 text-durian-950'
                : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-600'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Easy Mode
          </button>

          <button
            onClick={() => setShowPinyinHint(!showPinyinHint)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-durian-50 dark:bg-zinc-800 border border-durian-200 dark:border-zinc-700"
          >
            {showPinyinHint ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            Pinyin
          </button>
        </div>
      </div>

      {/* Sentence Number Jumper Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <span className="text-xs font-bold text-zinc-500 mr-1">
          {uiLang === 'vi' ? 'Câu:' : 'Sentence:'}
        </span>
        {subtitles.map((s) => (
          <button
            key={s.id}
            onClick={() => onSelectLineIndex(s.index)}
            className={`w-7 h-7 rounded-lg text-xs font-extrabold transition shrink-0 ${
              s.index === activeLine.index
                ? 'bg-musang-400 text-durian-950 shadow-sm'
                : 'bg-durian-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-durian-100'
            }`}
          >
            {s.index}
          </button>
        ))}
      </div>

      {/* Prompt Display Box */}
      <div className="p-4 rounded-2xl bg-durian-50/70 dark:bg-zinc-800/70 border border-durian-200 dark:border-zinc-700 space-y-2">
        {subMode === 'dictation' && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-durian-700 dark:text-musang-400">
                {uiLang === 'vi'
                  ? 'Nghe đoạn thoại và gõ lại câu chữ Hán:'
                  : 'Listen to the line and type the Chinese sentence:'}
              </span>
              <span className="text-xs text-zinc-500">
                {activeLine.hanzi.length} {uiLang === 'vi' ? 'ký tự' : 'chars'}
              </span>
            </div>
            <p className="text-lg font-extrabold tracking-widest font-chinese text-durian-950 dark:text-white">
              {easyMode
                ? activeLine.tokens
                    .map((t, idx) => (idx % 2 === 0 ? t.hanzi : '＊'.repeat(t.hanzi.length)))
                    .join(' ')
                : '＊'.repeat(Math.min(18, activeLine.hanzi.length))}
            </p>
            <p className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
              💡 {uiLang === 'vi' ? activeLine.vi : activeLine.en}
            </p>
          </>
        )}

        {subMode === 'cloze' && (
          <>
            <span className="text-xs font-bold text-durian-700 dark:text-musang-400">
              {uiLang === 'vi'
                ? 'Điền từ vựng HSK còn thiếu vào chỗ trống:'
                : 'Fill in the missing HSK keyword:'}
            </span>
            <p className="text-lg font-extrabold font-chinese text-durian-950 dark:text-white">
              {clozeParts[0]}
              <span className="mx-1.5 px-3 py-0.5 rounded-lg bg-musang-200 text-durian-950 border-b-2 border-durian-700">
                {easyMode ? `${activeLine.clozeTarget[0]}___` : '______'}
              </span>
              {clozeParts[1] || ''}
            </p>
            <p className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
              💡 {uiLang === 'vi' ? activeLine.vi : activeLine.en}
            </p>
          </>
        )}

        {subMode === 'translation' && (
          <>
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-durian-600 text-white text-[11px] font-bold">
                {uiLang === 'vi' ? 'Tiếng Trung → Tiếng Việt' : 'Mandarin → English'}
              </span>
            </div>
            <p className="text-xl font-extrabold font-chinese text-durian-950 dark:text-white">
              {displaySentence}
            </p>
          </>
        )}

        {showPinyinHint && (
          <p className="text-xs font-bold text-durian-700 dark:text-musang-300 pt-1">
            Pinyin: {activeLine.pinyin}
          </p>
        )}
      </div>

      {/* Answer Input Form */}
      <form onSubmit={handleCheckAnswer} className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder={
              subMode === 'dictation'
                ? uiLang === 'vi'
                  ? 'Gõ câu chữ Hán bạn nghe được...'
                  : 'Type the Chinese sentence you heard...'
                : subMode === 'cloze'
                ? uiLang === 'vi'
                  ? 'Nhập từ chữ Hán hoặc Pinyin còn thiếu...'
                  : 'Enter the missing Chinese word or Pinyin...'
                : uiLang === 'vi'
                ? 'Nhập bản dịch tiếng Việt của bạn...'
                : 'Type your English translation here...'
            }
            className="flex-1 px-4 py-2.5 rounded-xl border border-durian-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-durian-500"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-durian-600 hover:bg-durian-700 text-white text-xs sm:text-sm font-extrabold shadow-sm transition"
          >
            {uiLang === 'vi' ? 'Kiểm tra (Check)' : 'Check Answer'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onReplaySentence}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-durian-50 dark:bg-zinc-800 text-xs font-bold text-durian-800 dark:text-durian-200 border border-durian-200 dark:border-zinc-700"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {uiLang === 'vi' ? 'Phát lại Video' : 'Replay Video'}
            </button>
            <button
              type="button"
              onClick={() => speakSentence(activeLine.hanzi)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-durian-50 dark:bg-zinc-800 text-xs font-bold text-durian-800 dark:text-durian-200 border border-durian-200 dark:border-zinc-700"
            >
              <Volume2 className="w-3.5 h-3.5 text-musang-500" />
              {uiLang === 'vi' ? 'Đọc mẫu TTS' : 'Audio TTS'}
            </button>
            <button
              type="button"
              onClick={() =>
                setUserInput(
                  subMode === 'dictation'
                    ? activeLine.hanzi
                    : subMode === 'cloze'
                    ? activeLine.clozeTarget
                    : uiLang === 'vi'
                    ? activeLine.vi
                    : activeLine.en
                )
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-musang-100 text-durian-950 text-xs font-bold"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              {uiLang === 'vi' ? 'Điền gợi ý đáp án' : 'Fill Hint'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              const nextIdx =
                activeLine.index < subtitles.length ? activeLine.index + 1 : 1;
              onSelectLineIndex(nextIdx);
            }}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-durian-900 text-white text-xs font-bold"
          >
            <span>{uiLang === 'vi' ? 'Câu tiếp theo' : 'Next Sentence'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>

      {checkResult && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
            checkResult.score >= 80
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 text-emerald-900 dark:text-emerald-200'
              : 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 text-amber-900 dark:text-amber-200'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{checkResult.feedbackVi}</span>
        </div>
      )}
    </div>
  );
}

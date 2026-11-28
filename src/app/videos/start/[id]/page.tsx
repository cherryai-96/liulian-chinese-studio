'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Repeat,
  Search,
  BookOpen,
  Layers,
  Mic,
  Headphones,
  Sparkles,
  Users,
  MessageSquare,
  FileText,
  Share2,
  Check,
  Plus,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  X
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { ShadowingScorerPanel } from '@/components/ShadowingScorerPanel';
import { ListeningPracticePanel } from '@/components/ListeningPracticePanel';
import { ExercisesHubPanel } from '@/components/ExercisesHubPanel';
import { YouTubeSyncedPlayer } from '@/components/YouTubeSyncedPlayer';
import { useAppStore } from '@/store/useAppStore';
import { WordToken } from '@/types/lesson';

type LearningModeTab = 'shadowing' | 'pronunciation' | 'roleplay' | 'listening' | 'exercises';

const PLAYBACK_SPEEDS = [0.5, 0.75, 0.85, 1.0, 1.15, 1.25, 1.5, 1.75, 2.0];

function formatTimeMMSS(totalSeconds: number): string {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function VideoLearningDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const videoId = String(params?.id || 'cmuwt83s12bsioh6lghbyq4ym');

  const {
    uiLang,
    scriptMode,
    setScriptMode,
    videos,
    savedWords,
    toggleSaveWord,
    shadowingHistory,
    notes,
    addVideoNote,
    updateLessonTranslations
  } = useAppStore();

  const lesson = useMemo(() => {
    return videos.find((v) => v.id === videoId) || videos[0];
  }, [videos, videoId]);

  // Determine initial mode tab from query param `?t=...`
  const initialTab = useMemo<LearningModeTab>(() => {
    const t = searchParams?.get('t');
    if (t === 'pronunciation') return 'pronunciation';
    if (t === 'roleplay') return 'roleplay';
    if (t === 'dictation' || t === 'listening') return 'listening';
    if (t === 'summary' || t === 'exercises') return 'exercises';
    return 'shadowing';
  }, [searchParams]);

  const [modeTab, setModeTab] = useState<LearningModeTab>(initialTab);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number>(1);

  // Player states
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [useYoutubeEmbed, setUseYoutubeEmbed] = useState<boolean>(false);
  const [ytSeekTarget, setYtSeekTarget] = useState<number | null>(null);
  const [ytPauseTrigger, setYtPauseTrigger] = useState<number>(0);
  const [ytPlayTrigger, setYtPlayTrigger] = useState<number>(0);
  const [mobilePanel, setMobilePanel] = useState<'subtitles' | 'speaking' | 'practice'>('subtitles');
  const [maskBurnedSubtitles, setMaskBurnedSubtitles] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [currentTime, setCurrentTime] = useState<number>(0);

  // Subtitle & playback behavior toggles
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [showPinyin, setShowPinyin] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [pauseAfterEachLine, setPauseAfterEachLine] = useState(false);
  const [autoPauseOnLookup, setAutoPauseOnLookup] = useState(true);

  // A-B Loop state
  const [loopA, setLoopA] = useState<number | null>(null);
  const [loopB, setLoopB] = useState<number | null>(null);
  const [abLoopActive, setAbLoopActive] = useState(false);

  // Transcript Search
  const [captionSearch, setCaptionSearch] = useState('');

  // Word Lookup Dictionary Popover
  const [selectedWord, setSelectedWord] = useState<WordToken | null>(null);

  // Floating Left Quick Tools (Flashcards deck & Vocab Modal)
  const [showFlashcardDeck, setShowFlashcardDeck] = useState(false);
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [flashcardFlipped, setFlashcardFlipped] = useState(false);

  // Bottom Community & Personal Notes Tab
  const [bottomTab, setBottomTab] = useState<'comments' | 'notes' | 'share'>('notes');
  const [noteInput, setNoteInput] = useState('');
  const [isTranslatingBatch, setIsTranslatingBatch] = useState(false);

  // Auto-translate untranslated lines (those starting with "Câu #") around current playback window
  useEffect(() => {
    const startIdx = Math.max(0, activeSentenceIdx - 5);
    const windowLines = lesson.subtitles
      .slice(startIdx, startIdx + 30)
      .filter((s) => s.vi.startsWith('Câu #') || s.vi.startsWith('Câu:'));

    if (windowLines.length === 0 || isTranslatingBatch) return;

    let cancelled = false;
    setIsTranslatingBatch(true);

    fetch('/api/translate-lines', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: lesson.titleVi,
        lines: windowLines.map((w) => ({ index: w.index, hanzi: w.hanzi }))
      })
    })
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data?.ok && Array.isArray(data.translations)) {
          updateLessonTranslations(lesson.id, data.translations);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsTranslatingBatch(false);
      });

    return () => {
      cancelled = true;
    };
  }, [lesson.id, activeSentenceIdx, lesson.subtitles, isTranslatingBatch, lesson.titleVi, updateLessonTranslations]);

  useEffect(() => {
    setModeTab(initialTab);
    setUseYoutubeEmbed(Boolean(lesson.youtubeId));
  }, [initialTab, lesson.youtubeId]);

  // Auto-scroll active transcript line into view when video advances
  useEffect(() => {
    const el = document.getElementById(`transcript-line-${activeSentenceIdx}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeSentenceIdx]);

  const activeLine = useMemo(() => {
    return (
      lesson.subtitles.find((s) => s.index === activeSentenceIdx) ||
      lesson.subtitles[0]
    );
  }, [lesson.subtitles, activeSentenceIdx]);

  const speakChinese = (text: string, rate = 0.9) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    u.rate = rate;
    window.speechSynthesis.speak(u);
  };

  const handleTogglePlay = () => {
    if (useYoutubeEmbed && lesson.youtubeId) {
      if (isPlaying) {
        setYtPauseTrigger((n) => n + 1);
        setIsPlaying(false);
      } else {
        setYtPlayTrigger((n) => n + 1);
        setIsPlaying(true);
      }
      return;
    }
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const handlePauseVideo = () => {
    if (useYoutubeEmbed && lesson.youtubeId) {
      setYtPauseTrigger((n) => n + 1);
      setIsPlaying(false);
      return;
    }
    const v = videoRef.current;
    if (v && !v.paused) {
      v.pause();
    }
    setIsPlaying(false);
  };

  const handleSeekToLine = (lineIdx: number, autoPlay = true) => {
    const target = lesson.subtitles.find((s) => s.index === lineIdx);
    if (!target) return;
    setActiveSentenceIdx(lineIdx);
    if (useYoutubeEmbed && lesson.youtubeId) {
      setYtSeekTarget(target.startTime + Math.random() * 0.01);
      setCurrentTime(target.startTime);
      return;
    }
    const v = videoRef.current;
    if (v) {
      v.currentTime = target.startTime;
      setCurrentTime(target.startTime);
      if (autoPlay) {
        v.play().catch(() => {});
        setIsPlaying(true);
      }
    }
  };

  const syncPlaybackClock = (t: number) => {
    setCurrentTime(t);

    // Check A-B Loop boundary
    if (abLoopActive && loopA !== null && loopB !== null && loopB > loopA) {
      if (t >= loopB) {
        if (useYoutubeEmbed && lesson.youtubeId) {
          setYtSeekTarget(loopA + Math.random() * 0.01);
        } else if (videoRef.current) {
          videoRef.current.currentTime = loopA;
        }
        return;
      }
    }

    // Pause after each line check
    if (pauseAfterEachLine && t >= activeLine.endTime - 0.14 && isPlaying) {
      handlePauseVideo();
      return;
    }

    // Auto-sync active subtitle line with video playback time
    const matched = lesson.subtitles.find((s) => t >= s.startTime && t < s.endTime);
    if (matched && matched.index !== activeSentenceIdx) {
      setActiveSentenceIdx(matched.index);
    }
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    syncPlaybackClock(v.currentTime);
  };

  const handleSpeedChange = (spd: number) => {
    setPlaybackSpeed(spd);
    if (videoRef.current) {
      videoRef.current.playbackRate = spd;
    }
  };

  const handleWordClick = (tok: WordToken) => {
    if (autoPauseOnLookup) {
      handlePauseVideo();
    }
    setSelectedWord(tok);
    speakChinese(tok.hanzi, 0.85);
  };

  const filteredTranscript = useMemo(() => {
    if (!captionSearch.trim()) return lesson.subtitles;
    const q = captionSearch.toLowerCase();
    return lesson.subtitles.filter(
      (s) =>
        s.hanzi.toLowerCase().includes(q) ||
        s.pinyin.toLowerCase().includes(q) ||
        s.vi.toLowerCase().includes(q) ||
        s.en.toLowerCase().includes(q)
    );
  }, [lesson.subtitles, captionSearch]);

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    await addVideoNote({
      videoId: lesson.id,
      timestampSec: activeLine.startTime,
      content: noteInput.trim(),
      authorName: bottomTab === 'comments' ? 'Bạn học Sầu Riêng' : 'Sổ tay cá nhân',
      isPublicComment: bottomTab === 'comments'
    });
    setNoteInput('');
  };

  const currentFlashcard =
    lesson.vocabulary[flashcardIndex % Math.max(1, lesson.vocabulary.length)];

  return (
    <AppShell>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 space-y-5">
        {/* Top Breadcrumb + 5 Learning Mode Tabs (Shadowing, Pronunciation, Roleplay Duet, Listening, Exercises) */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-zinc-900 p-3 rounded-2xl border border-durian-200/80 dark:border-zinc-800 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/videos"
              className="p-2 rounded-xl bg-durian-50 dark:bg-zinc-800 hover:bg-durian-100 text-durian-800 dark:text-durian-200 transition shrink-0"
              title="Quay lại thư viện Video"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-musang-400 text-durian-950 shrink-0">
                  {lesson.hskBadge}
                </span>
                <h1 className="font-extrabold text-sm sm:text-base font-chinese truncate text-zinc-900 dark:text-white">
                  {scriptMode === 'simplified' ? lesson.titleZh : lesson.titleTraditional}
                </h1>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                {uiLang === 'vi' ? lesson.titleVi : lesson.titleEn}
              </p>
            </div>
          </div>

          {/* Learning Mode Tabs (Horizontal scroll on mobile) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 w-full lg:w-auto">
            {(
              [
                {
                  id: 'shadowing',
                  icon: Headphones,
                  vi: '1. Shadowing',
                  en: 'Shadowing'
                },
                {
                  id: 'pronunciation',
                  icon: Mic,
                  vi: '2. Phát âm & Thanh điệu',
                  en: 'Pronunciation'
                },
                {
                  id: 'roleplay',
                  icon: Users,
                  vi: '3. Đóng vai Hội thoại',
                  en: 'Roleplay Duet'
                },
                {
                  id: 'listening',
                  icon: BookOpen,
                  vi: '4. Luyện nghe (3 chế độ)',
                  en: 'Listening'
                },
                {
                  id: 'exercises',
                  icon: Sparkles,
                  vi: '5. Bài tập AI & Ngữ pháp',
                  en: 'Exercises & Guide'
                }
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = modeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setModeTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 transition ${
                    active
                      ? 'bg-durian-600 text-white shadow-sm'
                      : 'bg-durian-50/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-durian-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{uiLang === 'vi' ? tab.vi : tab.en}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Layout: Left (Video Player + Live Segmented Caption + Active Learning Engine) | Right (Interactive Transcript Sidebar) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT 8 COLUMNS */}
          <div className="lg:col-span-8 space-y-4">
            {/* Sticky Top Theater on Mobile: Video + Live Karaoke Pinyin + Vietnamese Translation */}
            <div className="sticky top-14 z-20 lg:static rounded-2xl overflow-hidden bg-zinc-950 border border-durian-800/40 shadow-xl relative">
              <div className="relative aspect-video bg-black flex items-center justify-center">
                {useYoutubeEmbed && lesson.youtubeId ? (
                  <YouTubeSyncedPlayer
                    youtubeId={lesson.youtubeId}
                    seekTargetSec={ytSeekTarget}
                    playbackSpeed={playbackSpeed}
                    isMuted={isMuted}
                    onTimeUpdate={syncPlaybackClock}
                    onPlayStateChange={setIsPlaying}
                    pauseTrigger={ytPauseTrigger}
                    playTrigger={ytPlayTrigger}
                  />
                ) : (
                  <video
                    ref={videoRef}
                    src={lesson.videoUrl}
                    poster={lesson.thumbnailUrl}
                    onTimeUpdate={handleTimeUpdate}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    className="w-full h-full object-cover"
                    playsInline
                  />
                )}

                {/* Hard-sub Burned Subtitle Blur Mask */}
                {maskBurnedSubtitles && (
                  <div
                    className="absolute bottom-3 left-8 right-8 h-14 rounded-xl bg-black/75 backdrop-blur-md border border-white/10 flex items-center justify-center pointer-events-none"
                  >
                    <span className="text-[11px] font-bold text-musang-300/90">
                      {uiLang === 'vi'
                        ? 'Đã che vùng phụ đề gốc trên hình video • Hãy nhìn thanh Pinyin tách từ bên dưới'
                        : 'Hard-sub region masked • Use the interactive segmented Pinyin bar below'}
                    </span>
                  </div>
                )}
              </div>

              {/* Player Custom Control Bar */}
              <div className="px-4 py-2.5 bg-zinc-900/95 text-white flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={handleTogglePlay}
                    className="p-2 rounded-xl bg-durian-600 hover:bg-durian-500 text-white transition"
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                  </button>

                  <button
                    onClick={() => {
                      if (videoRef.current) {
                        videoRef.current.muted = !isMuted;
                        setIsMuted(!isMuted);
                      }
                    }}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
                    aria-label="Mute"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>

                  <span className="text-xs font-mono text-zinc-300">
                    {formatTimeMMSS(currentTime)} / {lesson.durationLabel}
                  </span>
                </div>

                {/* Playback Speed (0.5x - 2.0x) & Behavior Switches */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-1 rounded-lg bg-white/10 text-musang-300 text-[11px] font-bold">
                    #{activeLine.index}/{lesson.subtitles.length}
                  </span>

                  <select
                    value={playbackSpeed}
                    onChange={(e) => handleSpeedChange(parseFloat(e.target.value))}
                    aria-label="Playback speed"
                    className="px-2 py-1 rounded-lg bg-white/10 text-xs font-bold text-musang-300 border border-white/15"
                  >
                    {PLAYBACK_SPEEDS.map((spd) => (
                      <option key={spd} value={spd} className="text-zinc-900">
                        {spd}x
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => setShowTranslation(!showTranslation)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                      showTranslation
                        ? 'bg-emerald-500 text-white border-emerald-400'
                        : 'bg-white/10 text-zinc-300 border-white/15'
                    }`}
                    title="Bật hoặc tắt phần dịch nghĩa Tiếng Việt ở phụ đề dưới video và cột phải"
                  >
                    {showTranslation
                      ? uiLang === 'vi'
                        ? 'Dịch Việt: BẬT'
                        : 'Translation: ON'
                      : uiLang === 'vi'
                      ? 'Dịch Việt: TẮT'
                      : 'Translation: OFF'}
                  </button>

                  <button
                    onClick={() => setMaskBurnedSubtitles(!maskBurnedSubtitles)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                      maskBurnedSubtitles
                        ? 'bg-musang-400 text-durian-950 border-musang-400'
                        : 'bg-white/10 text-zinc-300 border-white/15'
                    }`}
                    title="Che phụ đề dính cứng trên hình video gốc"
                  >
                    {maskBurnedSubtitles
                      ? uiLang === 'vi'
                        ? 'Đang che sub hình'
                        : 'Masked'
                      : uiLang === 'vi'
                      ? 'Che sub hình'
                      : 'Mask Sub'}
                  </button>

                  <button
                    onClick={() => setPauseAfterEachLine(!pauseAfterEachLine)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                      pauseAfterEachLine
                        ? 'bg-musang-400 text-durian-950 border-musang-400'
                        : 'bg-white/10 text-zinc-300 border-white/15'
                    }`}
                    title="Tự động tạm dừng video sau mỗi câu để bạn đọc nhại Shadowing"
                  >
                    {uiLang === 'vi' ? 'Dừng sau mỗi câu' : 'Pause each line'}
                  </button>

                  <button
                    onClick={() => setShowFlashcardDeck(!showFlashcardDeck)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                      showFlashcardDeck
                        ? 'bg-durian-500 text-white border-durian-400'
                        : 'bg-white/10 text-zinc-300 border-white/15'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Flashcards
                  </button>
                </div>
              </div>

              {/* LIVE SEGMENTED CAPTION BAR BELOW VIDEO (Word-Segmented Pinyin above Hanzi + Click Dictionary) */}
              <div className="p-4 sm:p-5 bg-gradient-to-b from-durian-950 to-zinc-950 text-white border-t border-durian-800/50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-musang-400 flex items-center gap-1.5">
                    <span>{activeLine.speakerName}</span>
                    <span>•</span>
                    <span>
                      {uiLang === 'vi'
                        ? 'Bấm vào bất kỳ từ nào để tra từ điển HSK & lưu từ vựng'
                        : 'Click any word token for instant HSK dictionary lookup'}
                    </span>
                  </span>

                  {/* Quick Subtitle Toggle Pills: Subtitles | Pinyin | Translation | 简/繁 */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setShowSubtitles(!showSubtitles)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        showSubtitles
                          ? 'bg-durian-600 text-white'
                          : 'bg-white/10 text-zinc-400'
                      }`}
                    >
                      {uiLang === 'vi' ? 'Chữ Hán' : 'Subtitles'}
                    </button>
                    <button
                      onClick={() => setShowPinyin(!showPinyin)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        showPinyin
                          ? 'bg-durian-600 text-white'
                          : 'bg-white/10 text-zinc-400'
                      }`}
                    >
                      Pinyin
                    </button>
                    <button
                      onClick={() => setShowTranslation(!showTranslation)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        showTranslation
                          ? 'bg-durian-600 text-white'
                          : 'bg-white/10 text-zinc-400'
                      }`}
                    >
                      {uiLang === 'vi' ? 'Nghĩa Việt' : 'Translation'}
                    </button>
                    <button
                      onClick={() =>
                        setScriptMode(
                          scriptMode === 'simplified' ? 'traditional' : 'simplified'
                        )
                      }
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-musang-400 text-durian-950"
                    >
                      {scriptMode === 'simplified' ? '简 → 繁' : '繁 → 简'}
                    </button>
                  </div>
                </div>

                {/* Segmented Word Tokens with Ruby Pinyin & Word-by-Word Karaoke Highlight */}
                {showSubtitles && (
                  <div className="flex justify-center py-1">
                    <div className="inline-flex flex-wrap items-end justify-center gap-x-3 gap-y-2 px-5 py-3 rounded-2xl bg-zinc-900/95 border border-durian-700/60 shadow-lg">
                      {activeLine.tokens.map((tok, idx) => {
                        const isWordSaved = savedWords.some((w) => w.hanzi === tok.hanzi);
                        const isSelected = selectedWord?.hanzi === tok.hanzi;
                        const lineDur = Math.max(0.5, activeLine.endTime - activeLine.startTime);
                        const lineProgress = Math.max(
                          0,
                          Math.min(0.999, (currentTime - activeLine.startTime) / lineDur)
                        );
                        const activeTokenIdx = Math.floor(lineProgress * activeLine.tokens.length);
                        const isSpokenNow = isPlaying && idx === activeTokenIdx;
                        const isSpokenPast = isPlaying && idx < activeTokenIdx;

                        return (
                          <button
                            key={`${tok.hanzi}-${idx}`}
                            onClick={() => handleWordClick(tok)}
                            className={`group px-2.5 py-1 rounded-xl transition-all duration-150 text-center border ${
                              isSelected
                                ? 'bg-musang-400 text-durian-950 border-musang-300 scale-105'
                                : isSpokenNow
                                ? 'bg-emerald-500/25 text-emerald-300 border-emerald-400 scale-105 shadow-sm'
                                : isSpokenPast
                                ? 'bg-durian-800/70 text-musang-200 border-durian-600/60'
                                : isWordSaved
                                ? 'bg-durian-800/80 text-white border-musang-400/60'
                                : 'bg-white/5 hover:bg-white/15 text-white border-transparent'
                            }`}
                          >
                            {showPinyin && (
                              <div
                                className={`text-xs font-bold tracking-wide ${
                                  isSelected
                                    ? 'text-durian-900'
                                    : isSpokenNow
                                    ? 'text-emerald-300'
                                    : 'text-musang-300'
                                }`}
                              >
                                {tok.pinyin}
                              </div>
                            )}
                            <div className="text-xl sm:text-2xl font-extrabold font-chinese mt-0.5">
                              {scriptMode === 'simplified' ? tok.hanzi : tok.traditional}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Translation Line Underneath */}
                {showTranslation && (
                  <p className="text-center text-sm sm:text-base font-bold text-white/95">
                    {uiLang === 'vi' ? activeLine.vi : activeLine.en}
                  </p>
                )}

                {/* Instant Word Lookup Dictionary Popover / Mobile Bottom Sheet */}
                {selectedWord && (
                  <div className="fixed inset-x-0 bottom-16 z-50 mx-3 sm:mx-0 sm:static sm:mt-2 p-4 sm:p-3.5 rounded-2xl bg-white text-zinc-900 shadow-2xl border-2 border-musang-400 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-extrabold font-chinese text-durian-900">
                            {scriptMode === 'simplified'
                              ? selectedWord.hanzi
                              : selectedWord.traditional}
                          </span>
                          <span className="text-sm font-bold text-durian-700">
                            [{selectedWord.pinyin}]
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-musang-300 text-durian-950">
                            {selectedWord.hsk}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm font-semibold text-zinc-700 mt-0.5">
                          {uiLang === 'vi' ? selectedWord.vi : selectedWord.en}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => speakChinese(selectedWord.hanzi, 0.8)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-durian-100 text-durian-900 text-xs font-bold"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        {uiLang === 'vi' ? 'Phát âm' : 'Listen'}
                      </button>

                      <button
                        onClick={() =>
                          toggleSaveWord({
                            hanzi: selectedWord.hanzi,
                            traditional: selectedWord.traditional,
                            pinyin: selectedWord.pinyin,
                            tones: selectedWord.tones,
                            hsk: selectedWord.hsk,
                            vi: selectedWord.vi,
                            en: selectedWord.en,
                            videoId: lesson.id
                          })
                        }
                        className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${
                          savedWords.some((w) => w.hanzi === selectedWord.hanzi)
                            ? 'bg-emerald-600 text-white'
                            : 'bg-durian-600 text-white'
                        }`}
                      >
                        {savedWords.some((w) => w.hanzi === selectedWord.hanzi) ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            {uiLang === 'vi' ? 'Đã lưu vào Sổ' : 'Saved'}
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            {uiLang === 'vi' ? 'Lưu từ vựng' : 'Save Word'}
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => setSelectedWord(null)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Optional Flashcard Deck Drawer if toggled */}
            {showFlashcardDeck && currentFlashcard && (
              <div className="rounded-2xl bg-gradient-to-r from-musang-100 via-durian-50 to-musang-100 dark:from-zinc-900 dark:to-zinc-800 border border-musang-300 dark:border-zinc-700 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <button
                  onClick={() => {
                    setFlashcardIndex((i) =>
                      i > 0 ? i - 1 : lesson.vocabulary.length - 1
                    );
                    setFlashcardFlipped(false);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 text-xs font-bold shadow-sm"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back
                </button>

                <div
                  onClick={() => setFlashcardFlipped(!flashcardFlipped)}
                  className="cursor-pointer text-center flex-1 py-2"
                >
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-durian-700 dark:text-musang-400">
                    Flashcard {flashcardIndex + 1}/{lesson.vocabulary.length} •{' '}
                    {uiLang === 'vi' ? 'Bấm để lật nghĩa' : 'Tap to see answer'}
                  </span>
                  <div className="text-2xl font-extrabold font-chinese text-durian-950 dark:text-white mt-1">
                    {scriptMode === 'simplified'
                      ? currentFlashcard.hanzi
                      : currentFlashcard.traditional}{' '}
                    <span className="text-base font-bold text-durian-700 dark:text-musang-400">
                      [{currentFlashcard.pinyin}]
                    </span>
                  </div>
                  {flashcardFlipped && (
                    <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300 mt-1">
                      {uiLang === 'vi' ? currentFlashcard.vi : currentFlashcard.en} —{' '}
                      {currentFlashcard.exampleZh}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => {
                    setFlashcardIndex((i) => (i + 1) % lesson.vocabulary.length);
                    setFlashcardFlipped(false);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-durian-600 text-white text-xs font-bold shadow-sm"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Mobile-Only 3-Tab Switcher (1. Phụ đề | 2. Luyện nói & AI | 3. Nghe & Bài tập) */}
            <div className="lg:hidden grid grid-cols-3 gap-1.5 bg-white dark:bg-zinc-900 p-1.5 rounded-2xl border border-durian-200 dark:border-zinc-800 shadow-sm">
              <button
                onClick={() => setMobilePanel('subtitles')}
                className={`py-2 px-2 rounded-xl text-xs font-extrabold transition ${
                  mobilePanel === 'subtitles'
                    ? 'bg-durian-600 text-white shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-300'
                }`}
              >
                1. Phụ đề ({lesson.subtitles.length})
              </button>
              <button
                onClick={() => setMobilePanel('speaking')}
                className={`py-2 px-2 rounded-xl text-xs font-extrabold transition ${
                  mobilePanel === 'speaking'
                    ? 'bg-durian-600 text-white shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-300'
                }`}
              >
                2. Luyện nói
              </button>
              <button
                onClick={() => setMobilePanel('practice')}
                className={`py-2 px-2 rounded-xl text-xs font-extrabold transition ${
                  mobilePanel === 'practice'
                    ? 'bg-durian-600 text-white shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-300'
                }`}
              >
                3. Bài tập
              </button>
            </div>

            {/* ACTIVE LEARNING ENGINE PANEL BASED ON TOP TAB */}
            <div className={mobilePanel === 'subtitles' ? 'hidden lg:block' : 'block'}>
              {(modeTab === 'shadowing' ||
                modeTab === 'pronunciation' ||
                modeTab === 'roleplay') && (
                <div className={mobilePanel === 'speaking' || mobilePanel === 'subtitles' ? 'block' : 'hidden lg:block'}>
                  <ShadowingScorerPanel
                    videoId={lesson.id}
                    activeLine={activeLine}
                    mode={modeTab}
                    onPauseVideo={handlePauseVideo}
                    onReplaySentence={() => handleSeekToLine(activeLine.index, true)}
                    onNextSentence={() => {
                      const next =
                        activeLine.index < lesson.subtitles.length
                          ? activeLine.index + 1
                          : 1;
                      handleSeekToLine(next, true);
                    }}
                  />
                </div>
              )}

              {modeTab === 'listening' && (
                <ListeningPracticePanel
                  subtitles={lesson.subtitles}
                  activeLine={activeLine}
                  onSelectLineIndex={(idx) => handleSeekToLine(idx, true)}
                  onReplaySentence={() => handleSeekToLine(activeLine.index, true)}
                />
              )}

              {modeTab === 'exercises' && <ExercisesHubPanel lesson={lesson} />}
            </div>

            {/* Bottom Community Comments, Personal Notes & Share Section */}
            <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 p-4 sm:p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-durian-100 dark:border-zinc-800 pb-2.5">
                <button
                  onClick={() => setBottomTab('notes')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                    bottomTab === 'notes'
                      ? 'bg-durian-600 text-white'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-durian-50'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  {uiLang === 'vi' ? 'Ghi chú cá nhân (Notes)' : 'Personal Notes'}
                </button>
                <button
                  onClick={() => setBottomTab('comments')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                    bottomTab === 'comments'
                      ? 'bg-durian-600 text-white'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-durian-50'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  {uiLang === 'vi' ? 'Thảo luận cộng đồng' : 'Comments'}
                </button>
                <button
                  onClick={() => setBottomTab('share')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                    bottomTab === 'share'
                      ? 'bg-durian-600 text-white'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-durian-50'
                  }`}
                >
                  <Share2 className="w-3.5 h-3.5" />
                  {uiLang === 'vi' ? 'Chia sẻ' : 'Share'}
                </button>
              </div>

              {bottomTab !== 'share' ? (
                <>
                  <form onSubmit={handleSaveNote} className="flex gap-2">
                    <input
                      type="text"
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder={
                        bottomTab === 'notes'
                          ? uiLang === 'vi'
                            ? `Ghi chú ngữ pháp/từ vựng tại câu #${activeLine.index} (đồng bộ Supabase)...`
                            : 'Take a personal note on this timestamp...'
                          : uiLang === 'vi'
                          ? 'Chia sẻ mẹo phát âm hoặc đặt câu hỏi cho cộng đồng...'
                          : 'Leave a comment...'
                      }
                      className="flex-1 px-3.5 py-2 rounded-xl border border-durian-200 dark:border-zinc-700 bg-durian-50/40 dark:bg-zinc-800 text-xs"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-durian-600 text-white text-xs font-extrabold"
                    >
                      {uiLang === 'vi' ? 'Lưu (Save)' : 'Save'}
                    </button>
                  </form>

                  <div className="space-y-2">
                    {notes
                      .filter((n) => n.videoId === lesson.id)
                      .map((n) => (
                        <div
                          key={n.id}
                          className="p-3 rounded-xl bg-durian-50/50 dark:bg-zinc-800/70 border border-durian-100 dark:border-zinc-700 text-xs flex items-start justify-between gap-2"
                        >
                          <div>
                            <div className="font-bold text-durian-800 dark:text-musang-400">
                              {n.authorName} •{' '}
                              <span className="font-mono">
                                00:{String(Math.floor(n.timestampSec)).padStart(2, '0')}
                              </span>
                            </div>
                            <p className="text-zinc-700 dark:text-zinc-300 mt-0.5">{n.content}</p>
                          </div>
                          <span className="text-[10px] text-zinc-400 shrink-0">{n.createdAt}</span>
                        </div>
                      ))}
                  </div>
                </>
              ) : (
                <div className="p-3 rounded-xl bg-durian-50 dark:bg-zinc-800 text-xs font-semibold flex items-center justify-between">
                  <span>
                    Link bài học: {typeof window !== 'undefined' ? window.location.href : `/videos/start/${lesson.id}`}
                  </span>
                  <button
                    onClick={() => {
                      if (typeof window !== 'undefined') {
                        navigator.clipboard.writeText(window.location.href);
                      }
                    }}
                    className="px-3 py-1 rounded-lg bg-durian-600 text-white font-bold"
                  >
                    Copy Link
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT 4 COLUMNS: Interactive Transcript / Subtitle Sidebar with A-B Loop & Per-Line Score Badges */}
          <aside
            className={`${
              mobilePanel === 'subtitles' ? 'flex' : 'hidden lg:flex'
            } lg:col-span-4 rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 shadow-sm overflow-hidden lg:sticky lg:top-20 flex-col max-h-[55vh] lg:max-h-[calc(100vh-6rem)]`}
          >
            {/* Transcript Header */}
            <div className="p-4 bg-durian-900 text-white space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm">
                    {uiLang === 'vi' ? 'Phụ Đề Tương Tác' : 'Interactive Subtitles'}
                  </span>
                  <button
                    onClick={() => setShowTranslation(!showTranslation)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold transition ${
                      showTranslation
                        ? 'bg-emerald-500 text-white'
                        : 'bg-white/15 text-durian-200'
                    }`}
                  >
                    {showTranslation ? 'Dịch: BẬT' : 'Dịch: TẮT'}
                  </button>
                </div>
                <span className="text-xs text-durian-200">
                  {lesson.subtitles.length} {uiLang === 'vi' ? 'câu' : 'lines'}
                  {isTranslatingBatch ? ' • Đang dịch...' : ''}
                </span>
              </div>

              {/* Search Captions Input */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-durian-300 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={captionSearch}
                  onChange={(e) => setCaptionSearch(e.target.value)}
                  placeholder={
                    uiLang === 'vi'
                      ? 'Tìm chữ Hán, Pinyin hoặc nghĩa trong phụ đề...'
                      : 'Search captions...'
                  }
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder-durian-200 focus:outline-none focus:ring-2 focus:ring-musang-400"
                />
              </div>

              {/* A-B Loop Control Bar */}
              <div className="flex items-center justify-between gap-1.5 pt-1 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setLoopA(activeLine.startTime)}
                    className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-mono font-bold"
                  >
                    A: {loopA !== null ? `${loopA.toFixed(1)}s` : '--:--'}
                  </button>
                  <button
                    onClick={() => setLoopB(activeLine.endTime)}
                    className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-mono font-bold"
                  >
                    B: {loopB !== null ? `${loopB.toFixed(1)}s` : '--:--'}
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      if (loopA === null) setLoopA(activeLine.startTime);
                      if (loopB === null) setLoopB(activeLine.endTime);
                      setAbLoopActive(!abLoopActive);
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-extrabold transition ${
                      abLoopActive
                        ? 'bg-musang-400 text-durian-950'
                        : 'bg-white/10 text-durian-100 hover:bg-white/20'
                    }`}
                  >
                    <Repeat className="w-3 h-3" />
                    A-B Loop
                  </button>
                  {(loopA !== null || loopB !== null) && (
                    <button
                      onClick={() => {
                        setLoopA(null);
                        setLoopB(null);
                        setAbLoopActive(false);
                      }}
                      className="px-1.5 py-1 rounded-lg bg-white/10 text-durian-200 hover:text-white"
                      title="Xoá vòng lặp A-B"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Numbered Playable Sentence List */}
            <div className="flex-1 overflow-y-auto divide-y divide-durian-100 dark:divide-zinc-800">
              {filteredTranscript.map((line) => {
                const isCurrent = line.index === activeSentenceIdx;
                const lineScore = shadowingHistory[`${lesson.id}_${line.index}`];

                return (
                  <div
                    key={line.id}
                    id={`transcript-line-${line.index}`}
                    onClick={() => handleSeekToLine(line.index, true)}
                    className={`p-3.5 cursor-pointer transition ${
                      isCurrent
                        ? 'bg-musang-50/90 dark:bg-zinc-800/90 border-l-4 border-l-durian-600'
                        : 'hover:bg-durian-50/50 dark:hover:bg-zinc-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-6 h-6 rounded-lg text-[11px] font-extrabold flex items-center justify-center ${
                            isCurrent
                              ? 'bg-durian-600 text-white'
                              : 'bg-durian-100 dark:bg-zinc-800 text-durian-800 dark:text-zinc-300'
                          }`}
                        >
                          {line.index}
                        </span>
                        <span className="text-[11px] font-bold text-zinc-500">
                          {line.speakerName}
                        </span>
                        <span className="text-[11px] font-mono text-zinc-400">
                          {formatTimeMMSS(line.startTime)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {lineScore && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              lineScore.overallScore >= 80
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            }`}
                          >
                            {lineScore.overallScore}đ
                          </span>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            speakChinese(line.hanzi, 0.9);
                          }}
                          className="p-1 rounded-lg hover:bg-durian-100 dark:hover:bg-zinc-700 text-durian-700 dark:text-durian-300"
                          title="Nghe câu này"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {showPinyin && (
                      <p className="text-xs font-bold text-durian-700 dark:text-musang-400">
                        {line.pinyin}
                      </p>
                    )}

                    <p className="text-sm sm:text-base font-extrabold font-chinese text-zinc-900 dark:text-white mt-0.5">
                      {scriptMode === 'simplified' ? line.hanzi : line.traditional}
                    </p>

                    {showTranslation && (
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                        {uiLang === 'vi' ? line.vi : line.en}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Thumb-Zone Study Action Bar (Fixed Bottom on Phone) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-durian-200 dark:border-zinc-800 px-3 py-2 flex items-center justify-between gap-2 shadow-lg">
        <button
          onClick={() => handleSeekToLine(activeLine.index, true)}
          className="flex items-center gap-1 px-3 py-2 rounded-xl bg-durian-50 dark:bg-zinc-800 text-durian-800 dark:text-durian-200 text-xs font-extrabold"
        >
          <Repeat className="w-4 h-4" />
          <span>Nghe lại</span>
        </button>

        <button
          onClick={handleTogglePlay}
          className="p-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-700 text-white"
          aria-label="Play or pause inline"
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
        </button>

        <button
          onClick={() => {
            setModeTab('shadowing');
            setMobilePanel('speaking');
          }}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-durian-600 text-white text-xs font-extrabold shadow-md"
        >
          <Mic className="w-4 h-4" />
          <span>Shadowing</span>
        </button>

        <button
          onClick={() => {
            const next = activeLine.index < lesson.subtitles.length ? activeLine.index + 1 : 1;
            handleSeekToLine(next, true);
          }}
          className="flex items-center gap-1 px-3 py-2 rounded-xl bg-musang-300 text-durian-950 text-xs font-extrabold"
        >
          <span>Tiếp</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </AppShell>
  );
}

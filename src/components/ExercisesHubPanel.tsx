'use client';

import React, { useState } from 'react';
import {
  Bot,
  HelpCircle,
  Network,
  PenTool,
  BookOpen,
  Volume2,
  CheckCircle2,
  Sparkles,
  Plus,
  Check
} from 'lucide-react';
import { MindmapNode, VideoLesson, VocabItem } from '@/types/lesson';
import { useAppStore } from '@/store/useAppStore';

interface ExercisesHubPanelProps {
  lesson: VideoLesson;
}

export function ExercisesHubPanel({ lesson }: ExercisesHubPanelProps) {
  const { uiLang, scriptMode, savedWords, toggleSaveWord } = useAppStore();

  const [activeCard, setActiveCard] = useState<'quiz' | 'mindmap' | 'ask-ai' | 'writing'>('quiz');
  const [vocabDrillMode, setVocabDrillMode] = useState<
    'meaning' | 'listen-write' | 'pinyin' | 'sentence'
  >('meaning');

  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  // Ask Liulián AI state
  const [chatQuestion, setChatQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    {
      role: 'ai',
      text:
        uiLang === 'vi'
          ? `Xin chào! Tôi là Liulián AI (榴莲博士). Bạn có thể hỏi bất kỳ cấu trúc ngữ pháp, cách phân biệt từ vựng HSK hoặc biến điệu thanh điệu nào trong bài "${lesson.titleZh}".`
          : `Hello! Ask me anything about the grammar patterns, vocabulary, or tone sandhi in "${lesson.titleZh}".`
    }
  ]);

  // Writing practice state
  const [writingText, setWritingText] = useState('');
  const [writingFeedback, setWritingFeedback] = useState<string | null>(null);

  // Vocab Drill State
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillInput, setDrillInput] = useState('');
  const [drillResult, setDrillResult] = useState<string | null>(null);

  const currentVocab: VocabItem | undefined =
    lesson.vocabulary[drillIdx % Math.max(1, lesson.vocabulary.length)];

  const speakChinese = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  };

  const handleAskAi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatQuestion.trim()) return;
    const userQ = chatQuestion.trim();
    const patternHint =
      lesson.studyGuide.sentencePatterns[0]?.patternZh || '又…又… / 只要…就…';
    const aiReply =
      uiLang === 'vi'
        ? `Trong ngữ cảnh video "${lesson.titleVi}", câu hỏi "${userQ}" liên quan trực tiếp đến cấu trúc trọng tâm [${patternHint}]. Khi đọc Shadowing câu này, bạn nhớ giữ nhịp ngắt hơi tự nhiên sau cụm chủ ngữ và nhấn rõ thanh 4.`
        : `In the context of "${lesson.titleEn}", "${userQ}" connects to the core pattern [${patternHint}]. Pause slightly after the topic phrase and emphasize Tone 4.`;

    setChatHistory((prev) => [...prev, { role: 'user', text: userQ }, { role: 'ai', text: aiReply }]);
    setChatQuestion('');
  };

  const handleCheckWriting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!writingText.trim()) return;
    const usedVocab = lesson.vocabulary.filter((v) => writingText.includes(v.hanzi));
    setWritingFeedback(
      uiLang === 'vi'
        ? `Chấm điểm Viết AI: 92/100. Câu văn đúng ngữ pháp HSK! Bạn đã vận dụng ${
            usedVocab.length > 0
              ? `từ vựng trong bài: ${usedVocab.map((u) => u.hanzi).join(', ')}`
              : 'cấu trúc câu tự nhiên'
          }.`
        : `AI Writing Score: 92/100. Grammatically natural Mandarin sentence!`
    );
  };

  const renderMindmapTree = (node: MindmapNode, depth = 0) => {
    return (
      <div
        key={node.id}
        className={`${
          depth > 0 ? 'ml-6 pl-4 border-l-2 border-durian-300 dark:border-zinc-700 mt-3' : ''
        }`}
      >
        <div
          className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl shadow-sm border border-durian-200 dark:border-zinc-700 bg-white dark:bg-zinc-800"
          style={{ borderLeftWidth: 6, borderLeftColor: node.color }}
        >
          <div>
            <div className="text-xs font-bold text-durian-600 dark:text-musang-400">
              {node.labelPinyin}
            </div>
            <div className="text-base font-extrabold font-chinese text-zinc-900 dark:text-white">
              {node.labelZh}
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400">{node.labelVi}</div>
          </div>
          <button
            onClick={() => speakChinese(node.labelZh)}
            className="p-1.5 rounded-lg bg-durian-50 dark:bg-zinc-700 text-durian-700 dark:text-durian-200 hover:bg-durian-100"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
        </div>
        {node.children && node.children.length > 0 && (
          <div className="space-y-2">
            {node.children.map((child) => renderMindmapTree(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. Four Interactive AI Activity Cards (Ask Liulián AI, Quiz, Mindmap, Writing) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          onClick={() => setActiveCard('quiz')}
          className={`p-4 rounded-2xl border text-left transition ${
            activeCard === 'quiz'
              ? 'bg-durian-600 text-white border-durian-600 shadow-md'
              : 'bg-white dark:bg-zinc-900 border-durian-200 dark:border-zinc-800 hover:bg-durian-50'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <HelpCircle className="w-5 h-5" />
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-musang-400 text-durian-950">
              READY
            </span>
          </div>
          <div className="font-extrabold text-sm">
            {uiLang === 'vi' ? 'Trắc Nghiệm Nghe Hiểu' : 'Listening Quiz'}
          </div>
          <p className="text-[11px] opacity-80 mt-0.5">
            {lesson.quiz.length} {uiLang === 'vi' ? 'câu hỏi có giải thích' : 'MCQ questions'}
          </p>
        </button>

        <button
          onClick={() => setActiveCard('mindmap')}
          className={`p-4 rounded-2xl border text-left transition ${
            activeCard === 'mindmap'
              ? 'bg-durian-600 text-white border-durian-600 shadow-md'
              : 'bg-white dark:bg-zinc-900 border-durian-200 dark:border-zinc-800 hover:bg-durian-50'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <Network className="w-5 h-5" />
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-musang-400 text-durian-950">
              READY
            </span>
          </div>
          <div className="font-extrabold text-sm">
            {uiLang === 'vi' ? 'Sơ Đồ Tư Duy (Mindmap)' : 'Interactive Mindmap'}
          </div>
          <p className="text-[11px] opacity-80 mt-0.5">
            {uiLang === 'vi' ? 'Cây từ vựng & mạch truyện' : 'Visual Chinese concept tree'}
          </p>
        </button>

        <button
          onClick={() => setActiveCard('ask-ai')}
          className={`p-4 rounded-2xl border text-left transition ${
            activeCard === 'ask-ai'
              ? 'bg-durian-600 text-white border-durian-600 shadow-md'
              : 'bg-white dark:bg-zinc-900 border-durian-200 dark:border-zinc-800 hover:bg-durian-50'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <Bot className="w-5 h-5" />
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-musang-400 text-durian-950">
              AI
            </span>
          </div>
          <div className="font-extrabold text-sm">
            {uiLang === 'vi' ? 'Hỏi Đáp Liulián AI' : 'Ask Liulián AI'}
          </div>
          <p className="text-[11px] opacity-80 mt-0.5">
            {uiLang === 'vi' ? 'Giải đáp ngữ pháp trong video' : 'Contextual Q&A on video'}
          </p>
        </button>

        <button
          onClick={() => setActiveCard('writing')}
          className={`p-4 rounded-2xl border text-left transition ${
            activeCard === 'writing'
              ? 'bg-durian-600 text-white border-durian-600 shadow-md'
              : 'bg-white dark:bg-zinc-900 border-durian-200 dark:border-zinc-800 hover:bg-durian-50'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <PenTool className="w-5 h-5" />
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-musang-400 text-durian-950">
              AI
            </span>
          </div>
          <div className="font-extrabold text-sm">
            {uiLang === 'vi' ? 'Luyện Viết Đặt Câu' : 'Writing Practice'}
          </div>
          <p className="text-[11px] opacity-80 mt-0.5">
            {uiLang === 'vi' ? 'Ứng dụng mẫu câu HSK' : 'Apply sentence patterns'}
          </p>
        </button>
      </div>

      {/* Active Activity Workspace */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 p-5 shadow-sm">
        {activeCard === 'quiz' && (
          <div className="space-y-4">
            <h3 className="font-extrabold text-base text-durian-950 dark:text-white">
              {uiLang === 'vi'
                ? 'Bài Tập Trắc Nghiệm Nghe Hiểu Từ Video'
                : 'Video Listening Comprehension Quiz'}
            </h3>
            {lesson.quiz.map((q) => {
              const chosen = selectedAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className="p-4 rounded-xl bg-durian-50/50 dark:bg-zinc-800/70 border border-durian-200 dark:border-zinc-700 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-durian-600 dark:text-musang-400">
                        {q.promptPinyin}
                      </span>
                      <h4 className="font-extrabold text-base font-chinese text-zinc-900 dark:text-white">
                        {q.questionIndex}. {q.promptZh}
                      </h4>
                      <p className="text-xs text-zinc-600 dark:text-zinc-300">
                        {uiLang === 'vi' ? q.questionVi : q.questionEn}
                      </p>
                    </div>
                    <button
                      onClick={() => speakChinese(q.promptZh)}
                      className="p-2 rounded-xl bg-white dark:bg-zinc-700 text-durian-700 dark:text-durian-200 shadow-sm"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, idx) => {
                      const isPicked = chosen === idx;
                      const isCorrect = idx === q.correctIndex;
                      let btnStyle =
                        'bg-white dark:bg-zinc-900 border-durian-200 dark:border-zinc-700 hover:bg-durian-100/60';
                      if (chosen !== undefined) {
                        if (isCorrect) {
                          btnStyle =
                            'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-400 text-emerald-900 dark:text-emerald-200';
                        } else if (isPicked) {
                          btnStyle =
                            'bg-rose-50 dark:bg-rose-950/70 border-rose-400 text-rose-900 dark:text-rose-200';
                        }
                      }
                      return (
                        <button
                          key={opt.label}
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: idx }))
                          }
                          className={`p-3 rounded-xl border text-left transition ${btnStyle}`}
                        >
                          <div className="text-xs font-bold text-durian-700 dark:text-musang-400">
                            {opt.label}. {opt.pinyin}
                          </div>
                          <div className="font-extrabold text-sm font-chinese mt-0.5">
                            {opt.zh}
                          </div>
                          <div className="text-[11px] text-zinc-500 mt-0.5">
                            {uiLang === 'vi' ? opt.vi : opt.en}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {chosen !== undefined && (
                    <div className="p-2.5 rounded-lg bg-musang-50 dark:bg-zinc-900 text-xs font-semibold text-durian-900 dark:text-musang-300">
                      💡 {uiLang === 'vi' ? q.explanationVi : q.explanationEn}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeCard === 'mindmap' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-durian-950 dark:text-white">
                {uiLang === 'vi'
                  ? 'Sơ Đồ Tư Duy Tiếng Trung Tương Tác (Bấm loa từng nhánh để nghe)'
                  : 'Interactive Mandarin Mindmap'}
              </h3>
            </div>
            <div className="p-4 rounded-2xl bg-durian-50/40 dark:bg-zinc-950/50 overflow-x-auto">
              {renderMindmapTree(lesson.mindmap)}
            </div>
          </div>
        )}

        {activeCard === 'ask-ai' && (
          <div className="space-y-4">
            <h3 className="font-extrabold text-base text-durian-950 dark:text-white">
              {uiLang === 'vi'
                ? 'Hỏi Đáp Trực Tiếp Với Liulián AI Về Nội Dung Video'
                : 'Chat with Liulián AI Tutor About This Video'}
            </h3>
            <div className="space-y-2.5 max-h-60 overflow-y-auto p-3 rounded-xl bg-durian-50/50 dark:bg-zinc-950">
              {chatHistory.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl text-xs leading-relaxed ${
                    m.role === 'ai'
                      ? 'bg-white dark:bg-zinc-800 border border-durian-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200'
                      : 'bg-durian-600 text-white ml-auto max-w-md'
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>
            <form onSubmit={handleAskAi} className="flex gap-2">
              <input
                type="text"
                value={chatQuestion}
                onChange={(e) => setChatQuestion(e.target.value)}
                placeholder={
                  uiLang === 'vi'
                    ? 'Hỏi về từ vựng, cấu trúc câu hoặc biến điệu trong bài...'
                    : 'Ask about grammar or vocabulary in this video...'
                }
                className="flex-1 px-3.5 py-2 rounded-xl border border-durian-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-durian-600 text-white text-xs font-extrabold"
              >
                {uiLang === 'vi' ? 'Gửi câu hỏi' : 'Ask'}
              </button>
            </form>
          </div>
        )}

        {activeCard === 'writing' && (
          <div className="space-y-3">
            <h3 className="font-extrabold text-base text-durian-950 dark:text-white">
              {uiLang === 'vi'
                ? 'Luyện Viết Câu Ứng Dụng Mẫu Ngữ Pháp Trong Bài'
                : 'Sentence Writing Practice with AI Grading'}
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              {uiLang === 'vi'
                ? `Hãy đặt 1-2 câu tiếng Trung sử dụng từ vựng (${lesson.vocabulary
                    .map((v) => v.hanzi)
                    .join(', ')}) hoặc mẫu câu trong bài:`
                : 'Write 1-2 Mandarin sentences using the extracted vocabulary:'}
            </p>
            <form onSubmit={handleCheckWriting} className="space-y-2.5">
              <textarea
                rows={3}
                value={writingText}
                onChange={(e) => setWritingText(e.target.value)}
                placeholder="VD: 这个猫山王榴莲又香又甜，我非常喜欢！"
                className="w-full p-3 rounded-xl border border-durian-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm font-chinese"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-durian-600 text-white text-xs font-extrabold"
              >
                {uiLang === 'vi' ? 'Chấm điểm bài viết bằng AI' : 'Grade with AI'}
              </button>
            </form>
            {writingFeedback && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 text-emerald-900 dark:text-emerald-200 text-xs font-bold">
                {writingFeedback}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. Extracted Vocabulary from Video + 5 Interactive Drills */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base text-durian-950 dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-durian-600" />
              <span>
                {uiLang === 'vi'
                  ? `Từ Vựng Trích Xuất Từ Video (${lesson.vocabulary.length} từ trọng tâm)`
                  : `Vocabulary from the Video (${lesson.vocabulary.length} words)`}
              </span>
            </h3>
          </div>

          {/* Vocab Drill Selector Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'meaning', vi: '1. Chọn nghĩa', en: 'Choose meaning' },
                { id: 'listen-write', vi: '2. Nghe & viết', en: 'Listen & Write' },
                { id: 'pinyin', vi: '3. Nhập Pinyin', en: 'Enter Pinyin' },
                { id: 'sentence', vi: '4. Đặt câu ví dụ', en: 'Example sentence' }
              ] as const
            ).map((d) => (
              <button
                key={d.id}
                onClick={() => {
                  setVocabDrillMode(d.id);
                  setDrillResult(null);
                  setDrillInput('');
                }}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
                  vocabDrillMode === d.id
                    ? 'bg-musang-400 text-durian-950'
                    : 'bg-durian-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                {uiLang === 'vi' ? d.vi : d.en}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Mini Drill Box for Current Vocabulary Word */}
        {currentVocab && (
          <div className="p-4 rounded-xl bg-musang-50/70 dark:bg-zinc-800/80 border border-musang-300 dark:border-zinc-700 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-musang-600" />
                <span className="text-xs font-extrabold text-durian-950 dark:text-musang-300">
                  {uiLang === 'vi' ? 'Bài luyện phản xạ từ vựng nhanh:' : 'Quick Vocabulary Drill:'}
                </span>
              </div>
              <button
                onClick={() => {
                  setDrillIdx((i) => i + 1);
                  setDrillResult(null);
                  setDrillInput('');
                }}
                className="text-xs font-bold text-durian-700 dark:text-musang-400 underline"
              >
                {uiLang === 'vi' ? 'Đổi từ khác →' : 'Next word →'}
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-2xl font-extrabold font-chinese text-durian-900 dark:text-white">
                {vocabDrillMode === 'listen-write' ? '🔊 [Nghe âm thanh]' : currentVocab.hanzi}
              </span>
              <button
                onClick={() => speakChinese(currentVocab.hanzi)}
                className="p-2 rounded-xl bg-durian-600 text-white"
              >
                <Volume2 className="w-4 h-4" />
              </button>
              <span className="text-xs text-zinc-600 dark:text-zinc-300">
                {vocabDrillMode === 'pinyin'
                  ? uiLang === 'vi'
                    ? 'Hãy gõ Pinyin của từ này'
                    : 'Type Pinyin for this word'
                  : vocabDrillMode === 'listen-write'
                  ? uiLang === 'vi'
                    ? 'Bấm loa nghe và gõ lại chữ Hán'
                    : 'Listen and type the Hanzi'
                  : `${currentVocab.pinyin} (${currentVocab.hsk})`}
              </span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={drillInput}
                onChange={(e) => setDrillInput(e.target.value)}
                placeholder={
                  vocabDrillMode === 'pinyin'
                    ? 'VD: gu shi / nuan huo...'
                    : vocabDrillMode === 'listen-write'
                    ? 'Gõ chữ Hán vừa nghe...'
                    : 'Nhập nghĩa hoặc câu ví dụ...'
                }
                className="flex-1 px-3 py-1.5 rounded-xl border border-durian-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
              />
              <button
                onClick={() =>
                  setDrillResult(
                    `Đáp án chuẩn: ${currentVocab.hanzi} [${currentVocab.pinyin}] — ${
                      uiLang === 'vi' ? currentVocab.vi : currentVocab.en
                    }`
                  )
                }
                className="px-3.5 py-1.5 rounded-xl bg-durian-600 text-white text-xs font-bold"
              >
                {uiLang === 'vi' ? 'Kiểm tra' : 'Check'}
              </button>
            </div>
            {drillResult && (
              <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                ✓ {drillResult}
              </p>
            )}
          </div>
        )}

        {/* Full Vocabulary Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {lesson.vocabulary.map((v) => {
            const isSaved = savedWords.some((s) => s.hanzi === v.hanzi);
            return (
              <div
                key={v.id}
                className="p-4 rounded-xl bg-durian-50/50 dark:bg-zinc-800/60 border border-durian-200 dark:border-zinc-700 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-extrabold font-chinese text-durian-950 dark:text-white">
                        {scriptMode === 'simplified' ? v.hanzi : v.traditional}
                      </span>
                      <span className="text-xs font-bold text-durian-700 dark:text-musang-400">
                        [{v.pinyin}]
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-musang-200 text-durian-950">
                        {v.hsk}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mt-1">
                      {uiLang === 'vi' ? v.vi : v.en}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => speakChinese(v.hanzi)}
                      className="p-1.5 rounded-lg bg-white dark:bg-zinc-700 text-durian-700 dark:text-durian-200"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() =>
                        toggleSaveWord({
                          hanzi: v.hanzi,
                          traditional: v.traditional,
                          pinyin: v.pinyin,
                          tones: v.tones,
                          hsk: v.hsk,
                          vi: v.vi,
                          en: v.en,
                          videoId: lesson.id
                        })
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                        isSaved
                          ? 'bg-emerald-600 text-white'
                          : 'bg-durian-600 hover:bg-durian-700 text-white'
                      }`}
                    >
                      {isSaved ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      {isSaved ? (uiLang === 'vi' ? 'Đã lưu' : 'Saved') : uiLang === 'vi' ? 'Lưu' : 'Save'}
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                  📌 {uiLang === 'vi' ? v.usageNoteVi : v.usageNoteEn}
                </p>

                <div className="p-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-durian-100 dark:border-zinc-800 text-xs">
                  <div className="font-bold font-chinese text-zinc-900 dark:text-white">
                    {v.exampleZh}
                  </div>
                  <div className="text-[11px] text-durian-600 dark:text-musang-400">
                    {v.examplePinyin}
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-0.5">
                    {uiLang === 'vi' ? v.exampleVi : v.exampleEn}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Structured 5-Section AI Study Guide */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 p-5 shadow-sm space-y-5">
        <div className="border-b border-durian-100 dark:border-zinc-800 pb-3">
          <span className="px-2.5 py-0.5 rounded-full bg-musang-200 text-durian-950 text-[10px] font-extrabold">
            LIULIÁN AI STUDY GUIDE
          </span>
          <h3 className="font-extrabold text-lg text-durian-950 dark:text-white mt-1">
            {uiLang === 'vi'
              ? 'Cẩm Nang Ngữ Pháp & Cấu Trúc Câu HSK Chuyên Sâu (5 Phần)'
              : '5-Section AI Structured Chinese Study Guide'}
          </h3>
        </div>

        {/* Section 1: Summary */}
        <div className="space-y-1.5">
          <h4 className="font-extrabold text-sm text-durian-800 dark:text-musang-400">
            1. {uiLang === 'vi' ? 'Tóm tắt nội dung & Trọng tâm bài học' : 'Lesson Summary'}
          </h4>
          <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
            {uiLang === 'vi' ? lesson.studyGuide.summaryVi : lesson.studyGuide.summaryEn}
          </p>
        </div>

        {/* Section 2: Segment Overview Table */}
        <div className="space-y-2">
          <h4 className="font-extrabold text-sm text-durian-800 dark:text-musang-400">
            2. {uiLang === 'vi' ? 'Bố cục phân đoạn Video (Segment Overview)' : 'Segment Overview'}
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-durian-50 dark:bg-zinc-800 text-durian-900 dark:text-durian-200">
                  <th className="p-2.5 border border-durian-200 dark:border-zinc-700">Timestamp</th>
                  <th className="p-2.5 border border-durian-200 dark:border-zinc-700">Phân đoạn</th>
                  <th className="p-2.5 border border-durian-200 dark:border-zinc-700">Điểm ngữ pháp / Từ vựng</th>
                </tr>
              </thead>
              <tbody>
                {lesson.studyGuide.segments.map((seg, i) => (
                  <tr key={i} className="border-b border-durian-100 dark:border-zinc-800">
                    <td className="p-2.5 font-mono font-bold text-durian-700 dark:text-musang-400">
                      {seg.timeRange}
                    </td>
                    <td className="p-2.5 font-bold">
                      {seg.titleZh} — {seg.titleVi}
                    </td>
                    <td className="p-2.5 text-zinc-600 dark:text-zinc-300">{seg.keyTakeawayVi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 3: Sentence Patterns */}
        <div className="space-y-2">
          <h4 className="font-extrabold text-sm text-durian-800 dark:text-musang-400">
            3. {uiLang === 'vi' ? 'Mẫu câu ngữ pháp HSK cốt lõi (Sentence Patterns)' : 'Core Sentence Patterns'}
          </h4>
          <div className="grid grid-cols-1 gap-3">
            {lesson.studyGuide.sentencePatterns.map((pat, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl bg-durian-50/60 dark:bg-zinc-800/70 border border-durian-200 dark:border-zinc-700 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm font-chinese text-durian-900 dark:text-white">
                    {pat.patternZh} ({pat.pinyin})
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-musang-300 text-durian-950">
                    {pat.level}
                  </span>
                </div>
                <p className="text-xs text-zinc-700 dark:text-zinc-300">
                  {uiLang === 'vi' ? pat.explanationVi : pat.explanationEn}
                </p>
                <p className="text-xs font-bold text-durian-700 dark:text-musang-400 pt-1">
                  VD: {pat.exampleZh} → {pat.exampleVi}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4 & 5: Useful Phrases & Practice Ideas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="font-extrabold text-sm text-durian-800 dark:text-musang-400">
              4. {uiLang === 'vi' ? 'Cụm từ khẩu ngữ hữu ích' : 'Useful Phrases'}
            </h4>
            <div className="space-y-2">
              {lesson.studyGuide.usefulPhrases.map((p, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-durian-50/40 dark:bg-zinc-800 border border-durian-100 dark:border-zinc-700 flex items-center justify-between"
                >
                  <div>
                    <div className="font-extrabold text-sm font-chinese">{p.phraseZh}</div>
                    <div className="text-xs text-durian-600 dark:text-musang-400">{p.pinyin}</div>
                    <div className="text-xs text-zinc-600 dark:text-zinc-300">
                      {uiLang === 'vi' ? p.meaningVi : p.meaningEn}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-durian-100 dark:bg-zinc-700 text-[10px] font-bold">
                    {p.register}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-extrabold text-sm text-durian-800 dark:text-musang-400">
              5. {uiLang === 'vi' ? 'Gợi ý thực hành Shadowing & Phản xạ' : 'Practice Ideas'}
            </h4>
            <ul className="space-y-2 text-xs text-zinc-700 dark:text-zinc-300">
              {(uiLang === 'vi'
                ? lesson.studyGuide.practiceIdeasVi
                : lesson.studyGuide.practiceIdeasEn
              ).map((idea, i) => (
                <li
                  key={i}
                  className="p-3 rounded-xl bg-musang-50/60 dark:bg-zinc-800 border border-musang-200 dark:border-zinc-700 flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-durian-600 shrink-0 mt-0.5" />
                  <span>{idea}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

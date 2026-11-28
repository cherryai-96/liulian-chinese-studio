'use client';

import React, { useState } from 'react';
import { Volume2, GraduationCap, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PitchContourCanvas } from '@/components/PitchContourCanvas';
import { generateReferencePitchFromTones } from '@/lib/mandarin-Click-scorer';
import { useAppStore } from '@/store/useAppStore';

const TONE_CARDS = [
  {
    tone: 1,
    nameVi: 'Thanh 1 (阴平 - 55)',
    nameEn: '1st Tone (High Flat 55)',
    sampleHanzi: '妈',
    samplePinyin: 'mā',
    meaningVi: 'Mẹ',
    descVi: 'Giữ cao và đều ngang từ đầu đến cuối (mức 5-5). Không lên không xuống.'
  },
  {
    tone: 2,
    nameVi: 'Thanh 2 (阳平 - 35)',
    nameEn: '2nd Tone (Rising 35)',
    sampleHanzi: '麻',
    samplePinyin: 'má',
    meaningVi: 'Cây gai / Tê',
    descVi: 'Đi từ mức trung bình vút lên cao (3-5), giống dấu sắc nhưng dứt khoát.'
  },
  {
    tone: 3,
    nameVi: 'Thanh 3 (上声 - 214)',
    nameEn: '3rd Tone (Dipping 214)',
    sampleHanzi: '马',
    samplePinyin: 'mǎ',
    meaningVi: 'Con ngựa',
    descVi: 'Hạ xuống đáy thấp nhất (2-1) rồi mới nhấc nhẹ lên (4). Trong câu thường chỉ đọc nửa thanh 3.'
  },
  {
    tone: 4,
    nameVi: 'Thanh 4 (去声 - 51)',
    nameEn: '4th Tone (Sharp Falling 51)',
    sampleHanzi: '骂',
    samplePinyin: 'mà',
    meaningVi: 'Mắng',
    descVi: 'Rơi mạnh và dứt khoát từ đỉnh cao nhất xuống đáy (5-1).'
  }
];

const INITIALS = ['b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'zh', 'ch', 'sh', 'r', 'z', 'c', 's'];
const FINALS = ['a', 'o', 'e', 'i', 'u', 'ü', 'ai', 'ei', 'ao', 'ou', 'an', 'en', 'ang', 'eng', 'ong'];

export default function PronunciationCoursesPage() {
  const { uiLang } = useAppStore();
  const [activeTone, setActiveTone] = useState(1);

  const speakMandarin = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    u.rate = 0.82;
    window.speechSynthesis.speak(u);
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="rounded-3xl bg-gradient-to-r from-durian-900 to-durian-700 text-white p-6 space-y-2 shadow-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-musang-400/20 text-musang-300 text-xs font-extrabold">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>MANDARIN PINYIN & TONE LAB</span>
          </div>
          <h1 className="text-2xl font-extrabold">
            {uiLang === 'vi'
              ? 'Khóa Học Chuẩn Hóa Phát Âm Pinyin & 4 Thanh Điệu'
              : 'Mandarin Pinyin & 4-Tone Mastery Course'}
          </h1>
          <p className="text-xs sm:text-sm text-durian-100">
            {uiLang === 'vi'
              ? 'Bấm vào từng thanh điệu, Thanh mẫu (Initials) và Vận mẫu (Finals) để nghe phát âm chuẩn và xem biểu đồ cao độ F0.'
              : 'Click any tone, Initial, or Final to hear standard Mandarin audio and inspect the Chao 5-level pitch contour.'}
          </p>
        </div>

        {/* 4 Tones Interactive Grid + F0 Visualizer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 grid grid-cols-2 gap-3">
            {TONE_CARDS.map((t) => (
              <button
                key={t.tone}
                onClick={() => {
                  setActiveTone(t.tone);
                  speakMandarin(t.sampleHanzi);
                }}
                className={`p-4 rounded-2xl border text-left transition ${
                  activeTone === t.tone
                    ? 'bg-durian-600 text-white border-durian-600 shadow-md'
                    : 'bg-white dark:bg-zinc-900 border-durian-200 dark:border-zinc-800 hover:bg-durian-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold">
                    {uiLang === 'vi' ? t.nameVi : t.nameEn}
                  </span>
                  <Volume2 className="w-4 h-4 opacity-80" />
                </div>
                <div className="text-3xl font-extrabold font-chinese my-2">
                  {t.sampleHanzi}{' '}
                  <span className="text-lg font-bold opacity-90">[{t.samplePinyin}]</span>
                </div>
                <p className="text-[11px] opacity-85">{t.descVi}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-musang-500" />
                <span>
                  {uiLang === 'vi'
                    ? `Đồ thị cao độ Thanh ${activeTone} theo thang 5 bậc Chao`
                    : `Chao 5-Level Pitch Curve for Tone ${activeTone}`}
                </span>
              </h3>
            </div>
            <PitchContourCanvas
              referenceContour={generateReferencePitchFromTones([activeTone], 24)}
              userContour={[]}
              isRecording={false}
              livePitchHz={null}
              height={165}
            />
            <div className="p-3 rounded-xl bg-musang-50 dark:bg-zinc-800 text-xs font-semibold text-durian-900 dark:text-musang-300">
              💡 Quy tắc Biến điệu Thanh 3 (Tone Sandhi): Khi 2 chữ Thanh 3 đi liền nhau (VD: 你好 nǐ hǎo, 小蝌蚪 xiǎo kēdǒu), chữ đứng trước tự động đọc thành Thanh 2 (ní hǎo).
            </div>
          </div>
        </div>

        {/* Initials & Finals Interactive Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 space-y-3">
            <h3 className="font-extrabold text-base">21 Thanh Mẫu (Initials / 声母)</h3>
            <div className="flex flex-wrap gap-2">
              {INITIALS.map((ini) => (
                <button
                  key={ini}
                  onClick={() => speakMandarin(`${ini}a`)}
                  className="px-3.5 py-2 rounded-xl bg-durian-50 dark:bg-zinc-800 hover:bg-durian-600 hover:text-white border border-durian-200 dark:border-zinc-700 font-extrabold text-sm transition"
                >
                  {ini}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 space-y-3">
            <h3 className="font-extrabold text-base">Vận Mẫu Phổ Biến (Finals / 韵母)</h3>
            <div className="flex flex-wrap gap-2">
              {FINALS.map((fin) => (
                <button
                  key={fin}
                  onClick={() => speakMandarin(fin)}
                  className="px-3.5 py-2 rounded-xl bg-musang-50 dark:bg-zinc-800 hover:bg-musang-400 hover:text-durian-950 border border-musang-200 dark:border-zinc-700 font-extrabold text-sm transition"
                >
                  {fin}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

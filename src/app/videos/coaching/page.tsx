'use client';

import React, { useState } from 'react';
import { Bot, Mic, Send, Volume2, Sparkles, Square } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAppStore } from '@/store/useAppStore';

interface CoachMessage {
  role: 'user' | 'ai';
  zh: string;
  pinyin?: string;
  vi?: string;
  correctionVi?: string;
}

const SCENARIOS = [
  {
    id: 'durian',
    titleVi: 'Mua sầu riêng Musang King ở chợ trái cây',
    titleEn: 'Buying Musang King Durian at the Market',
    hsk: 'HSK2',
    openingZh: '你好！欢迎光临，今天想买点什么水果？我们有刚到的猫山王榴莲！',
    openingPinyin: 'Nǐhǎo! Huānyíng guānglín, jīntiān xiǎng mǎi diǎn shénme shuǐguǒ? Wǒmen yǒu gāng dào de Māoshānwáng liúlián!',
    openingVi: 'Xin chào! Hoan nghênh quý khách, hôm nay bạn muốn mua trái cây gì? Bên tôi có sầu riêng Musang King mới về!'
  },
  {
    id: 'coffee',
    titleVi: 'Gọi cà phê & trà sữa tại Thượng Hải',
    titleEn: 'Ordering Coffee & Milk Tea in Shanghai',
    hsk: 'HSK1',
    openingZh: '您好，请问今天想喝点什么？冰的还是热的？',
    openingPinyin: 'Nínhǎo, qǐngwèn jīntiān xiǎng hē diǎn shénme? Bīng de háishi rè de?',
    openingVi: 'Xin chào, xin hỏi hôm nay bạn muốn uống gì ạ? Uống đá hay nóng?'
  },
  {
    id: 'interview',
    titleVi: 'Phỏng vấn xin việc bằng tiếng Trung',
    titleEn: 'Mandarin Job Interview Practice',
    hsk: 'HSK4',
    openingZh: '你好！请先简单介绍一下你自己和你的工作经验吧。',
    openingPinyin: 'Nǐhǎo! Qǐng xiān jiǎndān jièshào yíxià nǐ zìjǐ hé nǐ de gōngzuò jīngyàn ba.',
    openingVi: 'Xin chào! Bạn hãy giới thiệu ngắn gọn về bản thân và kinh nghiệm làm việc của bạn nhé.'
  }
];

export default function AiCoachingPage() {
  const { uiLang } = useAppStore();
  const [selectedScenario, setSelectedScenario] = useState(SCENARIOS[0]);
  const [messages, setMessages] = useState<CoachMessage[]>([
    {
      role: 'ai',
      zh: SCENARIOS[0].openingZh,
      pinyin: SCENARIOS[0].openingPinyin,
      vi: SCENARIOS[0].openingVi
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isListeningMic, setIsListeningMic] = useState(false);

  const speakZh = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  };

  const handleSelectScenario = (sc: (typeof SCENARIOS)[0]) => {
    setSelectedScenario(sc);
    setMessages([
      {
        role: 'ai',
        zh: sc.openingZh,
        pinyin: sc.openingPinyin,
        vi: sc.openingVi
      }
    ]);
    speakZh(sc.openingZh);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const content = (textToSend ?? inputText).trim();
    if (!content || isSending) return;
    setInputText('');

    const nextMessages: CoachMessage[] = [...messages, { role: 'user', zh: content }];
    setMessages(nextMessages);
    setIsSending(true);

    try {
      const groqKey =
        typeof window !== 'undefined' ? window.localStorage.getItem('liulian_groq_key') || '' : '';
      const geminiKey =
        typeof window !== 'undefined'
          ? window.localStorage.getItem('liulian_gemini_key') || ''
          : '';

      const res = await fetch('/api/ai-coach', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(groqKey ? { 'x-groq-key': groqKey } : {}),
          ...(geminiKey ? { 'x-gemini-key': geminiKey } : {})
        },
        body: JSON.stringify({
          message: content,
          scenario: selectedScenario.titleEn,
          hskLevel: selectedScenario.hsk,
          history: nextMessages.map((m) => ({ role: m.role, text: m.zh }))
        })
      });

      const data = await res.json();
      if (data?.ok) {
        const aiMsg: CoachMessage = {
          role: 'ai',
          zh: data.replyZh,
          pinyin: data.replyPinyin,
          vi: data.replyVi,
          correctionVi: data.correctionVi
        };
        setMessages((prev) => [...prev, aiMsg]);
        speakZh(data.replyZh);
      }
    } finally {
      setIsSending(false);
    }
  };

  const toggleVoiceInput = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    setIsListeningMic(true);
    const recog = new SpeechRecognition();
    recog.lang = 'zh-CN';
    recog.interimResults = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recog.onresult = (ev: any) => {
      const transcript = ev.results[0][0].transcript;
      setIsListeningMic(false);
      handleSendMessage(transcript);
    };
    recog.onerror = () => setIsListeningMic(false);
    recog.onend = () => setIsListeningMic(false);
    recog.start();
  };

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Scenario Picker */}
        <aside className="lg:col-span-4 space-y-3">
          <div className="p-4 rounded-2xl bg-durian-900 text-white space-y-1">
            <div className="flex items-center gap-2 font-extrabold text-sm">
              <Bot className="w-4 h-4 text-musang-400" />
              <span>LIULIAN AI COACHING 1-1</span>
            </div>
            <p className="text-xs text-durian-200">
              {uiLang === 'vi'
                ? 'Chọn tình huống thực tế và nói chuyện trực tiếp bằng micro hoặc gõ chữ.'
                : 'Pick a real-world scenario and converse via microphone or text.'}
            </p>
          </div>

          <div className="space-y-2">
            {SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                onClick={() => handleSelectScenario(sc)}
                className={`w-full p-4 rounded-2xl border text-left transition ${
                  selectedScenario.id === sc.id
                    ? 'bg-durian-600 text-white border-durian-600 shadow-md'
                    : 'bg-white dark:bg-zinc-900 border-durian-200 dark:border-zinc-800 hover:bg-durian-50'
                }`}
              >
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-musang-400 text-durian-950">
                  {sc.hsk}
                </span>
                <div className="font-bold text-sm mt-1.5">
                  {uiLang === 'vi' ? sc.titleVi : sc.titleEn}
                </div>
              </button>
            ))}
          </div>
        </aside>

        {/* Live Conversation Window */}
        <section className="lg:col-span-8 rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 shadow-sm flex flex-col h-[74vh]">
          <div className="p-4 border-b border-durian-100 dark:border-zinc-800 flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-sm">
                {uiLang === 'vi' ? selectedScenario.titleVi : selectedScenario.titleEn}
              </h2>
              <span className="text-[11px] text-durian-600 font-bold">
                Groq Llama-3.3-70B + Mandarin TTS Voice
              </span>
            </div>
            <button
              onClick={() => speakZh(messages[messages.length - 1]?.zh || '')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-durian-50 dark:bg-zinc-800 text-xs font-bold text-durian-800 dark:text-durian-200"
            >
              <Volume2 className="w-3.5 h-3.5" />
              {uiLang === 'vi' ? 'Nghe lại câu AI' : 'Replay AI'}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-2xl max-w-xl ${
                  m.role === 'ai'
                    ? 'bg-durian-50/80 dark:bg-zinc-800 border border-durian-200 dark:border-zinc-700'
                    : 'bg-durian-600 text-white ml-auto'
                }`}
              >
                {m.pinyin && (
                  <div className="text-xs font-bold text-durian-700 dark:text-musang-400">
                    {m.pinyin}
                  </div>
                )}
                <div className="text-base font-extrabold font-chinese mt-0.5">{m.zh}</div>
                {m.vi && (
                  <div className="text-xs text-zinc-600 dark:text-zinc-300 mt-1">{m.vi}</div>
                )}
                {m.correctionVi && (
                  <div className="mt-2 p-2 rounded-xl bg-musang-100/90 text-durian-950 text-[11px] font-bold flex items-start gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                    <span>{m.correctionVi}</span>
                  </div>
                )}
              </div>
            ))}
            {isSending && (
              <p className="text-xs text-zinc-400 animate-pulse">AI đang suy nghĩ phản hồi...</p>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 border-t border-durian-100 dark:border-zinc-800 flex items-center gap-2"
          >
            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`p-2.5 rounded-xl text-white transition ${
                isListeningMic ? 'bg-rose-600 animate-pulse' : 'bg-musang-500 hover:bg-musang-600'
              }`}
              title="Nói tiếng Trung vào micro"
            >
              {isListeningMic ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                uiLang === 'vi'
                  ? 'Nói hoặc gõ tiếng Trung (VD: 老板，这个榴莲怎么卖？)...'
                  : 'Speak or type Mandarin reply...'
              }
              className="flex-1 px-4 py-2.5 rounded-xl border border-durian-200 dark:border-zinc-700 bg-durian-50/40 dark:bg-zinc-800 text-sm"
            />
            <button
              type="submit"
              disabled={isSending}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-durian-600 hover:bg-durian-700 text-white text-xs font-extrabold"
            >
              <Send className="w-4 h-4" />
              {uiLang === 'vi' ? 'Gửi' : 'Send'}
            </button>
          </form>
        </section>
      </div>
    </AppShell>
  );
}

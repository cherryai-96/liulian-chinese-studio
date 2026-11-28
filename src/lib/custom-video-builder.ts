import { pinyin } from 'pinyin-pro';
import { HskLevel, SubtitleLine, VideoLesson, WordToken } from '@/types/lesson';
import { generateReferencePitchFromTones } from './mandarin-Click-scorer';

const QUICK_DICT: Record<string, { vi: string; en: string; hsk: HskLevel; trad?: string }> = {
  你好: { vi: 'xin chào', en: 'hello', hsk: 'HSK1', trad: '你好' },
  欢迎: { vi: 'hoan nghênh / chào mừng', en: 'welcome', hsk: 'HSK2', trad: '歡迎' },
  来到: { vi: 'đến với', en: 'arrive at', hsk: 'HSK2', trad: '來到' },
  榴莲: { vi: 'sầu riêng', en: 'durian', hsk: 'HSK3', trad: '榴蓮' },
  中文: { vi: 'tiếng Trung', en: 'Chinese language', hsk: 'HSK1', trad: '中文' },
  课堂: { vi: 'lớp học', en: 'classroom', hsk: 'HSK3', trad: '課堂' },
  我们: { vi: 'chúng ta', en: 'we / us', hsk: 'HSK1', trad: '我們' },
  一起: { vi: 'cùng nhau', en: 'together', hsk: 'HSK2', trad: '一起' },
  练习: { vi: 'luyện tập', en: 'practice', hsk: 'HSK2', trad: '練習' },
  发音: { vi: 'phát âm', en: 'pronunciation', hsk: 'HSK3', trad: '發音' },
  和: { vi: 'và', en: 'and', hsk: 'HSK1', trad: '和' },
  听力: { vi: 'kỹ năng nghe', en: 'listening skill', hsk: 'HSK3', trad: '聽力' },
  坚持: { vi: 'kiên trì', en: 'persist', hsk: 'HSK4', trad: '堅持' },
  每天: { vi: 'mỗi ngày', en: 'every day', hsk: 'HSK2', trad: '每天' },
  跟读: { vi: 'đọc nhại theo (shadowing)', en: 'shadowing', hsk: 'HSK3', trad: '跟讀' }
};

function extractToneNumbers(text: string): number[] {
  const raw = pinyin(text, { pattern: 'num', type: 'array' });
  return raw.map((n) => {
    const parsed = parseInt(n, 10);
    return parsed >= 1 && parsed <= 4 ? parsed : 5;
  });
}

export function segmentChineseSentenceToTokens(hanziSentence: string, hsk: HskLevel): WordToken[] {
  const clean = hanziSentence.replace(/[，。！？、；：“”‘’（）\s]/g, '');
  const tokens: WordToken[] = [];
  let i = 0;

  while (i < clean.length) {
    const twoChar = clean.slice(i, i + 2);
    if (twoChar.length === 2 && QUICK_DICT[twoChar]) {
      const info = QUICK_DICT[twoChar];
      tokens.push({
        hanzi: twoChar,
        traditional: info.trad || twoChar,
        pinyin: pinyin(twoChar),
        tones: extractToneNumbers(twoChar),
        hsk: info.hsk,
        vi: info.vi,
        en: info.en
      });
      i += 2;
      continue;
    }

    const ch = clean[i];
    const singleInfo = QUICK_DICT[ch];
    tokens.push({
      hanzi: ch,
      traditional: singleInfo?.trad || ch,
      pinyin: pinyin(ch),
      tones: extractToneNumbers(ch),
      hsk: singleInfo?.hsk || hsk,
      vi: singleInfo?.vi || `Từ Hán: ${ch}`,
      en: singleInfo?.en || `Character: ${ch}`
    });
    i += 1;
  }

  return tokens;
}

export function buildCustomVideoLesson(params: {
  urlOrTitle: string;
  customTitle?: string;
  hskLevel: HskLevel;
  category: string;
  rawTranscriptZh?: string;
}): VideoLesson {
  const { urlOrTitle, customTitle, hskLevel, category, rawTranscriptZh } = params;

  // Detect YouTube ID if user pasted a YouTube link
  let youtubeId: string | undefined;
  const ytMatch = urlOrTitle.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
  if (ytMatch) {
    youtubeId = ytMatch[1];
  }

  const defaultLines = rawTranscriptZh?.trim()
    ? rawTranscriptZh
        .split(/\n+/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [
        '欢迎来到榴莲中文课堂，今天我们一起练习发音和听力。',
        '只要坚持每天跟读十分钟，你的中文声调就会越来越自然。'
      ];

  const subtitles: SubtitleLine[] = defaultLines.map((lineText, idx) => {
    const tokens = segmentChineseSentenceToTokens(lineText, hskLevel);
    const allTones = tokens.flatMap((t) => t.tones);
    return {
      id: `custom-sub-${idx + 1}`,
      index: idx + 1,
      startTime: idx * 5,
      endTime: (idx + 1) * 5,
      speaker: idx % 2 === 0 ? 'A' : 'B',
      speakerName: idx % 2 === 0 ? 'Người nói A (主播)' : 'Người nói B (嘉宾)',
      hanzi: lineText,
      traditional: lineText,
      pinyin: pinyin(lineText),
      vi:
        idx === 0
          ? 'Chào mừng đến với lớp học tiếng Trung Sầu Riêng (Liulián), hôm nay chúng ta cùng luyện phát âm và nghe hiểu.'
          : 'Chỉ cần kiên trì luyện Shadowing 10 phút mỗi ngày, thanh điệu tiếng Trung của bạn sẽ ngày càng tự nhiên.',
      en:
        idx === 0
          ? 'Welcome to Liulián Chinese Studio; today we practice pronunciation and listening together.'
          : 'As long as you persist in shadowing 10 minutes daily, your Mandarin tones will become more natural.',
      clozeTarget: tokens[0]?.hanzi || '中文',
      referencePitch: generateReferencePitchFromTones(allTones, 6),
      tokens
    };
  });

  const titleZh =
    customTitle?.trim() ||
    `${hskLevel}｜自选视频跟读：欢迎来到榴莲中文课堂`;

  return {
    id: `custom-${Date.now()}`,
    titleZh,
    titleTraditional: titleZh,
    titlePinyin: pinyin(titleZh),
    titleVi: `${hskLevel} | Video Tự Chọn AI Tạo Phụ Đề Pinyin & Bài Tập`,
    titleEn: `${hskLevel} | Custom Imported Video with AI Segmented Pinyin`,
    descriptionVi: 'Video được tạo tự động bởi công cụ AI Import của Liulián 榴莲 kèm tách từ, Pinyin, đồ thị thanh điệu F0 và bộ bài tập.',
    descriptionEn: 'Custom imported video with AI word segmentation, Pinyin, F0 pitch contour, and exercises.',
    youtubeId,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnailUrl: youtubeId
      ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
      : 'https://images.unsplash.com/photo-1588964895597-cfccd6e2dbf9?auto=format&fit=crop&w=900&q=80',
    durationSeconds: subtitles.length * 5,
    durationLabel: `00:${String(subtitles.length * 5).padStart(2, '0')}`,
    hskLevel,
    hskBadge: hskLevel,
    category,
    tabSection: 'library',
    learnersCount: '1',
    commentsCount: 1,
    uploader: 'Bạn học Sầu Riêng',
    createdAgo: 'Vừa xong',
    tags: [category, hskLevel, 'AI Import'],
    subtitles,
    vocabulary: [
      {
        id: `cv-1`,
        hanzi: '跟读',
        traditional: '跟讀',
        pinyin: 'gēn dú',
        tones: [1, 2],
        hsk: 'HSK3',
        pos: 'Động từ (动词)',
        vi: 'Đọc nhại theo (Shadowing)',
        en: 'Shadowing / read after speaker',
        usageNoteVi: 'Phương pháp luyện khẩu ngữ và thanh điệu hiệu quả nhất.',
        usageNoteEn: 'Most effective technique for mastering Mandarin tones and prosody.',
        exampleZh: '我每天用榴莲中文练习视频跟读。',
        examplePinyin: 'Wǒ měitiān yòng Liúlián Zhōngwén liànxí shìpín gēndú.',
        exampleVi: 'Tôi dùng Liulián Chinese mỗi ngày để luyện Shadowing qua video.',
        exampleEn: 'I use Liulián Chinese every day to practice video shadowing.'
      }
    ],
    quiz: [
      {
        id: 'cq-1',
        questionIndex: 1,
        timestampSec: 0,
        promptZh: '这段视频主要练习什么内容？',
        promptPinyin: 'Zhè duàn shìpín zhǔyào liànxí shénme nèiróng?',
        questionVi: 'Đoạn video này chủ yếu luyện nội dung gì?',
        questionEn: 'What does this video mainly practice?',
        options: [
          { label: 'A', zh: '中文发音、声调与听力跟读', pinyin: 'Zhōngwén fāyīn, shēngdiào yǔ tīnglì gēndú', vi: 'Phát âm, thanh điệu và nghe nhại tiếng Trung', en: 'Mandarin pronunciation, tones, and listening shadowing' },
          { label: 'B', zh: '数学公式', pinyin: 'Shùxué gōngshì', vi: 'Công thức toán học', en: 'Math formulas' }
        ],
        correctIndex: 0,
        explanationVi: 'Nội dung câu đầu tiên của video.',
        explanationEn: 'Stated in line 1 of the transcript.'
      }
    ],
    mindmap: {
      id: 'custom-mm',
      labelZh: '自选视频核心要点',
      labelPinyin: 'Zìxuǎn shìpín héxīn yàodiǎn',
      labelVi: 'Trọng Tâm Video Tự Chọn',
      color: '#7D9B3A',
      children: [
        {
          id: 'cm-1',
          labelZh: '发音与声调',
          labelPinyin: 'Fāyīn yǔ shēngdiào',
          labelVi: 'Phát âm & Thanh điệu',
          color: '#F59E0B'
        },
        {
          id: 'cm-2',
          labelZh: '每天跟读练习',
          labelPinyin: 'Měitiān gēndú liànxí',
          labelVi: 'Luyện Shadowing mỗi ngày',
          color: '#10B981'
        }
      ]
    },
    studyGuide: {
      summaryVi: 'Tài liệu học tập AI tự động trích xuất từ video bạn vừa nhập vào hệ thống Liulián 榴莲.',
      summaryEn: 'AI-generated study guide extracted from your custom imported video.',
      segments: [
        { timeRange: '00:00 - 00:10', titleZh: '核心跟读片段', titleVi: 'Phân đoạn luyện nói trọng tâm', keyTakeawayVi: 'Tách từ tự động và khớp đường cong thanh điệu F0.' }
      ],
      sentencePatterns: [
        {
          patternZh: '只要 + Kiên trì, 就 + Tiến bộ',
          pinyin: 'zhǐyào ... jiù ...',
          level: 'HSK3',
          explanationVi: 'Cấu trúc điều kiện: Chỉ cần... thì sẽ...',
          explanationEn: 'Conditional pattern: As long as..., then...',
          exampleZh: '只要坚持每天跟读，声调就会越来越自然。',
          exampleVi: 'Chỉ cần kiên trì đọc nhại mỗi ngày, thanh điệu sẽ ngày càng tự nhiên.'
        }
      ],
      usefulPhrases: [
        { phraseZh: '练习发音', pinyin: 'liànxí fāyīn', meaningVi: 'luyện phát âm', meaningEn: 'practice pronunciation', register: 'Học tập' }
      ],
      practiceIdeasVi: ['Chuyển sang tab Shadowing và bấm nút Thu âm để kiểm tra độ khớp đường cong thanh điệu.'],
      practiceIdeasEn: ['Switch to the Shadowing tab and record your voice to test your F0 tone contour.']
    }
  };
}

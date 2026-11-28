export type HskLevel = 'HSK1' | 'HSK2' | 'HSK3' | 'HSK4' | 'HSK5' | 'HSK6';
export type UiLang = 'vi' | 'en';
export type ScriptMode = 'simplified' | 'traditional';

export interface WordToken {
  hanzi: string;
  traditional: string;
  pinyin: string;
  tones: number[]; // 1..5 (5 = neutral tone)
  hsk: HskLevel;
  vi: string;
  en: string;
  grammarNote?: string;
}

export interface SubtitleLine {
  id: string;
  index: number;
  startTime: number; // seconds
  endTime: number;   // seconds
  speaker: 'A' | 'B' | 'Narrator';
  speakerName: string;
  hanzi: string;
  traditional: string;
  pinyin: string;
  vi: string;
  en: string;
  clozeTarget: string; // Word blanked out in Cloze mode
  referencePitch: number[]; // Normalized reference F0 contour (0..100) for Mandarin tone curve
  tokens: WordToken[];
}

export interface VocabItem {
  id: string;
  hanzi: string;
  traditional: string;
  pinyin: string;
  tones: number[];
  hsk: HskLevel;
  pos: string;
  vi: string;
  en: string;
  usageNoteVi: string;
  usageNoteEn: string;
  exampleZh: string;
  examplePinyin: string;
  exampleVi: string;
  exampleEn: string;
}

export interface QuizQuestion {
  id: string;
  questionIndex: number;
  timestampSec: number;
  promptZh: string;
  promptPinyin: string;
  questionVi: string;
  questionEn: string;
  options: {
    label: string;
    zh: string;
    pinyin: string;
    vi: string;
    en: string;
  }[];
  correctIndex: number;
  explanationVi: string;
  explanationEn: string;
}

export interface MindmapNode {
  id: string;
  labelZh: string;
  labelPinyin: string;
  labelVi: string;
  color: string;
  children?: MindmapNode[];
}

export interface StudyGuideSection {
  summaryVi: string;
  summaryEn: string;
  segments: {
    timeRange: string;
    titleZh: string;
    titleVi: string;
    keyTakeawayVi: string;
  }[];
  sentencePatterns: {
    patternZh: string;
    pinyin: string;
    level: HskLevel;
    explanationVi: string;
    explanationEn: string;
    exampleZh: string;
    exampleVi: string;
  }[];
  usefulPhrases: {
    phraseZh: string;
    pinyin: string;
    meaningVi: string;
    meaningEn: string;
    register: string;
  }[];
  practiceIdeasVi: string[];
  practiceIdeasEn: string[];
}

export interface VideoLesson {
  id: string;
  titleZh: string;
  titleTraditional: string;
  titlePinyin: string;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  youtubeId?: string;
  videoUrl: string;
  thumbnailUrl: string;
  durationSeconds: number;
  durationLabel: string;
  hskLevel: HskLevel;
  hskBadge: string;
  category: string;
  tabSection: 'library' | 'explore' | 'shorts';
  learnersCount: string;
  commentsCount: number;
  uploader: string;
  createdAgo: string;
  tags: string[];
  subtitles: SubtitleLine[];
  vocabulary: VocabItem[];
  quiz: QuizQuestion[];
  mindmap: MindmapNode;
  studyGuide: StudyGuideSection;
}

export interface CharacterScoreResult {
  char: string;
  traditional: string;
  pinyin: string;
  expectedTone: number;
  detectedTone: number;
  initialFinalScore: number; // Thanh mẫu + Vận mẫu (0-100)
  toneScore: number;         // Thanh điệu 1-4/5 (0-100)
  overallScore: number;      // Tổng điểm chữ (0-100)
  toneSandhiApplied?: boolean;
  feedbackVi: string;
}

export interface ShadowingScoreReport {
  sentenceIndex: number;
  overallScore: number;
  accuracyScore: number;     // Phoneme initial + final
  toneScore: number;         // Tone contour DTW + Tone Sandhi
  fluencyScore: number;      // Speech rate & pause smoothness
  completenessScore: number; // Omission / insertion check
  rhythmSynchronyScore: number; // Timing alignment with original video
  engineUsed: 'azure-gop-hybrid' | 'client-dsp-pitch-dtw';
  characterScores: CharacterScoreResult[];
  userPitchContour: number[];
  referencePitchContour: number[];
  spokenTranscript: string;
  coachAdviceVi: string;
  coachAdviceEn: string;
}

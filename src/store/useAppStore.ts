import { create } from 'zustand';
import {
  HskLevel,
  ScriptMode,
  ShadowingScoreReport,
  UiLang,
  VideoLesson,
  VocabItem
} from '@/types/lesson';
import { INITIAL_VIDEOS } from '@/lib/seed-data';
import { getSupabaseClient } from '@/lib/supabase';

export interface SavedWordEntry {
  id: string;
  hanzi: string;
  traditional: string;
  pinyin: string;
  tones: number[];
  hsk: HskLevel;
  vi: string;
  en: string;
  videoId?: string;
  masteryLevel: number;
  createdAt: string;
}

export interface VideoNoteEntry {
  id: string;
  videoId: string;
  timestampSec: number;
  content: string;
  authorName: string;
  isPublicComment: boolean;
  createdAt: string;
}

interface AppState {
  uiLang: UiLang;
  scriptMode: ScriptMode;
  darkMode: boolean;
  sidebarCollapsed: boolean;
  targetHsk: HskLevel;
  streakDays: number;
  supabaseConnected: boolean;
  supabaseStatusMsg: string;

  videos: VideoLesson[];
  savedWords: SavedWordEntry[];
  shadowingHistory: Record<string, ShadowingScoreReport>; // key = `${videoId}_${sentenceIndex}`
  notes: VideoNoteEntry[];

  setUiLang: (lang: UiLang) => void;
  setScriptMode: (mode: ScriptMode) => void;
  toggleDarkMode: () => void;
  toggleSidebar: () => void;
  setTargetHsk: (hsk: HskLevel) => void;

  syncFromSupabase: () => Promise<void>;
  seedVideosToSupabase: () => Promise<{ ok: boolean; message: string }>;
  addCustomVideo: (lesson: VideoLesson) => Promise<void>;
  updateLessonTranslations: (
    videoId: string,
    translations: { index: number; vi: string; en: string }[]
  ) => void;
  toggleSaveWord: (word: {
    hanzi: string;
    traditional: string;
    pinyin: string;
    tones: number[];
    hsk: HskLevel;
    vi: string;
    en: string;
    videoId?: string;
  }) => Promise<void>;
  recordShadowingAttempt: (videoId: string, report: ShadowingScoreReport) => Promise<void>;
  addVideoNote: (note: Omit<VideoNoteEntry, 'id' | 'createdAt'>) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  uiLang: 'vi',
  scriptMode: 'simplified',
  darkMode: false,
  sidebarCollapsed: false,
  targetHsk: 'HSK2',
  streakDays: 7,
  supabaseConnected: false,
  supabaseStatusMsg: 'Local + Supabase Ready',

  videos: INITIAL_VIDEOS,
  savedWords: [
    {
      id: 'init-durian',
      hanzi: '榴莲',
      traditional: '榴蓮',
      pinyin: 'liú lián',
      tones: [2, 2],
      hsk: 'HSK3',
      vi: 'Quả sầu riêng (Musang King)',
      en: 'Durian fruit',
      videoId: 'durian-market-hsk2',
      masteryLevel: 4,
      createdAt: new Date().toISOString()
    },
    {
      id: 'init-story',
      hanzi: '故事',
      traditional: '故事',
      pinyin: 'gù shi',
      tones: [4, 5],
      hsk: 'HSK3',
      vi: 'Câu chuyện, truyện kể',
      en: 'Story, tale',
      videoId: 'cmuwt83s12bsioh6lghbyq4ym',
      masteryLevel: 3,
      createdAt: new Date().toISOString()
    }
  ],
  shadowingHistory: {},
  notes: [
    {
      id: 'n-1',
      videoId: 'cmuwt83s12bsioh6lghbyq4ym',
      timestampSec: 9.2,
      content: 'Câu số 3 có cụm 请问您看见…了吗 rất hay để dùng khi hỏi đường ở Bắc Kinh!',
      authorName: 'Minh Anh (HSK3)',
      isPublicComment: true,
      createdAt: '2 giờ trước'
    },
    {
      id: 'n-2',
      videoId: 'cmuwt83s12bsioh6lghbyq4ym',
      timestampSec: 14.0,
      content: 'Nhớ biến điệu thanh 3 ở cụm 两只 (liǎng zhī) và 眼睛 (yǎnjing - thanh nhẹ).',
      authorName: 'Ghi chú của tôi',
      isPublicComment: false,
      createdAt: 'Hôm nay'
    }
  ],

  setUiLang: (uiLang) => set({ uiLang }),
  setScriptMode: (scriptMode) => set({ scriptMode }),
  toggleDarkMode: () =>
    set((s) => {
      const next = !s.darkMode;
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next);
      }
      return { darkMode: next };
    }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setTargetHsk: (targetHsk) => set({ targetHsk }),

  syncFromSupabase: async () => {
    const client = getSupabaseClient();
    if (!client) {
      set({
        supabaseConnected: false,
        supabaseStatusMsg: 'Chưa cấu hình URL/Key Supabase (đang chạy bộ nhớ Local)'
      });
      return;
    }

    try {
      const { data: vocabRows, error: vocabErr } = await client
        .from('saved_vocabulary')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (vocabErr) {
        set({
          supabaseConnected: true,
          supabaseStatusMsg: `Đã nối Supabase (${vocabErr.message})`
        });
        return;
      }

      if (vocabRows && vocabRows.length > 0) {
        const mapped: SavedWordEntry[] = vocabRows.map((r: Record<string, unknown>) => ({
          id: String(r.id),
          hanzi: String(r.hanzi),
          traditional: String(r.traditional || r.hanzi),
          pinyin: String(r.pinyin),
          tones: Array.isArray(r.tone_numbers) ? (r.tone_numbers as number[]) : [1],
          hsk: (String(r.hsk_level || 'HSK2') as HskLevel),
          vi: String(r.meaning_vi || ''),
          en: String(r.meaning_en || ''),
          videoId: r.video_id ? String(r.video_id) : undefined,
          masteryLevel: Number(r.mastery_level || 1),
          createdAt: String(r.created_at || new Date().toISOString())
        }));
        set({ savedWords: mapped });
      }

      // Sync videos from Supabase (merges custom localhost/Vercel imports with INITIAL_VIDEOS)
      const { data: videoRows } = await client
        .from('videos')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(60);

      if (videoRows && videoRows.length > 0) {
        const mappedVideos: VideoLesson[] = videoRows.map((r: Record<string, unknown>) => ({
          id: String(r.id),
          titleZh: String(r.title_zh || ''),
          titleTraditional: String(r.title_trad || r.title_zh || ''),
          titlePinyin: String(r.title_pinyin || ''),
          titleVi: String(r.title_vi || ''),
          titleEn: String(r.title_en || ''),
          descriptionVi: String(r.description_vi || ''),
          descriptionEn: String(r.description_en || ''),
          youtubeId: r.youtube_id ? String(r.youtube_id) : undefined,
          videoUrl: String(r.video_url || ''),
          thumbnailUrl: String(r.thumbnail_url || ''),
          durationSeconds: Number(r.duration_seconds || 180),
          durationLabel: String(r.duration_label || '03:00'),
          hskLevel: (String(r.hsk_level || 'HSK2') as HskLevel),
          hskBadge: String(r.hsk_level || 'HSK2'),
          category: String(r.category || 'Beginner'),
          tabSection: (String(r.tab_section || 'library') as 'library' | 'explore' | 'shorts'),
          learnersCount: String(r.learners_count || '12.4K'),
          commentsCount: 0,
          uploader: String(r.uploader || 'LIULIAN Official'),
          createdAgo: String(r.created_ago || 'Gần đây'),
          tags: Array.isArray(r.tags) ? (r.tags as string[]) : [],
          subtitles: Array.isArray(r.subtitles) ? (r.subtitles as VideoLesson['subtitles']) : [],
          vocabulary: Array.isArray(r.vocabulary) ? (r.vocabulary as VideoLesson['vocabulary']) : [],
          quiz: Array.isArray(r.quiz) ? (r.quiz as VideoLesson['quiz']) : [],
          mindmap: (r.mindmap as VideoLesson['mindmap']) || INITIAL_VIDEOS[0].mindmap,
          studyGuide: (r.study_guide as VideoLesson['studyGuide']) || INITIAL_VIDEOS[0].studyGuide
        }));

        const existingIds = new Set(mappedVideos.map((v) => v.id));
        const remainingSeeds = INITIAL_VIDEOS.filter((v) => !existingIds.has(v.id));
        set({ videos: [...mappedVideos, ...remainingSeeds] });
      }

      set({
        supabaseConnected: true,
        supabaseStatusMsg: 'Đã đồng bộ trực tiếp với Supabase PostgreSQL'
      });
    } catch (err) {
      set({
        supabaseConnected: false,
        supabaseStatusMsg: `Lỗi kết nối Supabase: ${(err as Error).message}`
      });
    }
  },

  seedVideosToSupabase: async () => {
    const client = getSupabaseClient();
    if (!client) {
      return { ok: false, message: 'Vui lòng nhập Supabase URL và Anon Key trước.' };
    }

    const payload = get().videos.map((v) => ({
      id: v.id,
      title_zh: v.titleZh,
      title_trad: v.titleTraditional,
      title_pinyin: v.titlePinyin,
      title_vi: v.titleVi,
      title_en: v.titleEn,
      description_vi: v.descriptionVi,
      description_en: v.descriptionEn,
      youtube_id: v.youtubeId || null,
      video_url: v.videoUrl,
      thumbnail_url: v.thumbnailUrl,
      duration_seconds: v.durationSeconds,
      duration_label: v.durationLabel,
      hsk_level: v.hskLevel,
      category: v.category,
      tab_section: v.tabSection,
      learners_count: v.learnersCount,
      uploader: v.uploader,
      created_ago: v.createdAgo,
      tags: v.tags,
      subtitles: v.subtitles,
      vocabulary: v.vocabulary,
      quiz: v.quiz,
      mindmap: v.mindmap,
      study_guide: v.studyGuide
    }));

    const { error } = await client.from('videos').upsert(payload, { onConflict: 'id' });
    if (error) {
      return {
        ok: false,
        message: `Chưa tìm thấy bảng hoặc lỗi RLS: ${error.message}. Hãy copy SQL trong mục Cấu hình Supabase chạy vào SQL Editor.`
      };
    }

    set({
      supabaseConnected: true,
      supabaseStatusMsg: `Đã đồng bộ ${payload.length} video HSK lên Supabase!`
    });
    return { ok: true, message: `Đã đẩy ${payload.length} bài học video lên Supabase thành công!` };
  },

  addCustomVideo: async (lesson) => {
    set((s) => ({ videos: [lesson, ...s.videos] }));
    const client = getSupabaseClient();
    if (client) {
      await client.from('videos').upsert({
        id: lesson.id,
        title_zh: lesson.titleZh,
        title_trad: lesson.titleTraditional,
        title_pinyin: lesson.titlePinyin,
        title_vi: lesson.titleVi,
        title_en: lesson.titleEn,
        description_vi: lesson.descriptionVi,
        description_en: lesson.descriptionEn,
        youtube_id: lesson.youtubeId || null,
        video_url: lesson.videoUrl,
        thumbnail_url: lesson.thumbnailUrl,
        duration_seconds: lesson.durationSeconds,
        duration_label: lesson.durationLabel,
        hsk_level: lesson.hskLevel,
        category: lesson.category,
        tab_section: lesson.tabSection,
        learners_count: lesson.learnersCount,
        uploader: lesson.uploader,
        created_ago: lesson.createdAgo,
        tags: lesson.tags,
        subtitles: lesson.subtitles,
        vocabulary: lesson.vocabulary,
        quiz: lesson.quiz,
        mindmap: lesson.mindmap,
        study_guide: lesson.studyGuide
      });
    }
  },

  updateLessonTranslations: (videoId, translations) => {
    const map = new Map(translations.map((t) => [t.index, t]));
    set((s) => ({
      videos: s.videos.map((v) => {
        if (v.id !== videoId) return v;
        return {
          ...v,
          subtitles: v.subtitles.map((sub) => {
            const tr = map.get(sub.index);
            if (!tr) return sub;
            return { ...sub, vi: tr.vi || sub.vi, en: tr.en || sub.en };
          })
        };
      })
    }));
  },

  toggleSaveWord: async (word) => {
    const existing = get().savedWords.find((w) => w.hanzi === word.hanzi);
    if (existing) {
      set((s) => ({
        savedWords: s.savedWords.filter((w) => w.hanzi !== word.hanzi)
      }));
      const client = getSupabaseClient();
      if (client) {
        await client.from('saved_vocabulary').delete().eq('hanzi', word.hanzi);
      }
      return;
    }

    const newEntry: SavedWordEntry = {
      id: `w-${Date.now()}`,
      hanzi: word.hanzi,
      traditional: word.traditional,
      pinyin: word.pinyin,
      tones: word.tones,
      hsk: word.hsk,
      vi: word.vi,
      en: word.en,
      videoId: word.videoId,
      masteryLevel: 1,
      createdAt: new Date().toISOString()
    };

    set((s) => ({ savedWords: [newEntry, ...s.savedWords] }));

    const client = getSupabaseClient();
    if (client) {
      await client.from('saved_vocabulary').upsert(
        {
          user_id: 'guest-learner',
          video_id: word.videoId || null,
          hanzi: word.hanzi,
          traditional: word.traditional,
          pinyin: word.pinyin,
          tone_numbers: word.tones,
          hsk_level: word.hsk,
          meaning_vi: word.vi,
          meaning_en: word.en,
          mastery_level: 1
        },
        { onConflict: 'user_id,hanzi' }
      );
    }
  },

  recordShadowingAttempt: async (videoId, report) => {
    const key = `${videoId}_${report.sentenceIndex}`;
    set((s) => ({
      shadowingHistory: {
        ...s.shadowingHistory,
        [key]: report
      }
    }));

    const client = getSupabaseClient();
    if (client) {
      await client.from('shadowing_attempts').insert({
        user_id: 'guest-learner',
        video_id: videoId,
        sentence_index: report.sentenceIndex,
        sentence_hanzi: report.spokenTranscript,
        overall_score: report.overallScore,
        accuracy_score: report.accuracyScore,
        tone_score: report.toneScore,
        fluency_score: report.fluencyScore,
        rhythm_score: report.rhythmSynchronyScore,
        engine_used: report.engineUsed,
        character_scores: report.characterScores,
        pitch_contour_user: report.userPitchContour
      });
    }
  },

  addVideoNote: async (note) => {
    const entry: VideoNoteEntry = {
      ...note,
      id: `note-${Date.now()}`,
      createdAt: 'Vừa xong'
    };
    set((s) => ({ notes: [entry, ...s.notes] }));

    const client = getSupabaseClient();
    if (client) {
      await client.from('video_notes').insert({
        user_id: 'guest-learner',
        video_id: note.videoId,
        timestamp_sec: note.timestampSec,
        content: note.content,
        is_public_comment: note.isPublicComment,
        author_name: note.authorName
      });
    }
  }
}));

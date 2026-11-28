import { HskLevel, SubtitleLine, VideoLesson } from '@/types/lesson';
import { pinyin } from 'pinyin-pro';
import { generateReferencePitchFromTones } from './mandarin-Click-scorer';
import { segmentChineseSentenceToTokens } from './custom-video-builder';
import realSubtitlesMap from './real-subtitles.json';

export const HSK_LEVELS = ['ALL', 'HSK1', 'HSK2', 'HSK3', 'HSK4', 'HSK5', 'HSK6'] as const;

export const VIDEO_CATEGORIES = [
  'All',
  'Beginner',
  'Podcast',
  'Technology',
  'AI',
  'News',
  'Motivation',
  'Business',
  'Work',
  'Film & anime',
  'Education',
  'Culture',
  'Other'
] as const;

export const PLAYLISTS_DATA = [
  {
    id: 'pl-tadpole-stories',
    titleVi: 'Truyện Cổ Tích & Thành Ngữ Trung Hoa (HSK 1-2)',
    titleEn: 'Classic Chinese Stories & Idioms (HSK 1-2)',
    descriptionVi: 'Học phát âm chuẩn qua các câu chuyện kinh điển: Khắc Chu Cầu Kiếm (刻舟求剑), Nòng Nọc Tìm Mẹ (小蝌蚪找妈妈).',
    descriptionEn: 'Master standard Mandarin pronunciation with classic stories: Carving a Boat, Little Tadpoles.',
    learners: '114.3K',
    videosCount: 38,
    tag: 'Film & anime',
    hskBadge: 'HSK 1-2',
    thumbnail: 'https://i.ytimg.com/vi/7fV7EER3mdY/hqdefault.jpg'
  },
  {
    id: 'pl-city-podcast',
    titleVi: 'Podcast Đời Sống & Văn Hóa Trung Quốc (HSK 3-4)',
    titleEn: 'Daily Life & Culture Mandarin Podcasts (HSK 3-4)',
    descriptionVi: 'Luyện nghe và Shadowing giọng tự nhiên: Vì sao người Trung thích uống nước nóng, Sống xanh có khó không.',
    descriptionEn: 'Natural conversational Mandarin podcasts about daily habits and Chinese culture.',
    learners: '89.7K',
    videosCount: 56,
    tag: 'Podcast',
    hskBadge: 'HSK 3-4',
    thumbnail: 'https://i.ytimg.com/vi/hBPECevVz-k/hqdefault.jpg'
  },
  {
    id: 'pl-business-ai',
    titleVi: 'Tân Tứ Đại Phát Minh & Công Nghệ AI (HSK 5-6)',
    titleEn: 'China New 4 Inventions & AI Tech (HSK 5-6)',
    descriptionVi: 'Tàu cao tốc, thanh toán di động, thương mại điện tử và trí tuệ nhân tạo tại Trung Quốc hiện đại.',
    descriptionEn: 'High-speed rail, mobile payments, e-commerce, and AI in modern China.',
    learners: '46.2K',
    videosCount: 29,
    tag: 'AI',
    hskBadge: 'HSK 5-6',
    thumbnail: 'https://i.ytimg.com/vi/-zp8Hi-xONI/hqdefault.jpg'
  }
];

const RAW_INITIAL_VIDEOS: VideoLesson[] = [
  {
    id: 'ke-zhou-qiu-jian-hsk1',
    titleZh: 'HSK 1–2｜刻舟求剑｜成语故事学中文',
    titleTraditional: 'HSK 1–2｜刻舟求劍｜成語故事學中文',
    titlePinyin: 'Kè zhōu qiú jiàn | Chéngyǔ gùshi xué Zhōngwén',
    titleVi: 'HSK 1–2 | Khắc Chu Cầu Kiếm (Đánh Dấu Thuyền Tìm Kiếm) | Truyện Thành Ngữ',
    titleEn: 'HSK 1–2 | Carving a Boat to Find a Sword | Learn Chinese Through Stories',
    descriptionVi: 'Câu chuyện thành ngữ kinh điển trên Corodomo giúp luyện phát âm HSK 1-2, từ vựng diễn tả hành động và tư duy linh hoạt.',
    descriptionEn: 'Classic Chinese idiom story for HSK 1-2 learners with slow, clear Mandarin and full Pinyin.',
    youtubeId: 'E-kEJVVti8s',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnailUrl: 'https://i.ytimg.com/vi/E-kEJVVti8s/hqdefault.jpg',
    durationSeconds: 498,
    durationLabel: '08:18',
    hskLevel: 'HSK1',
    hskBadge: 'HSK 1-2',
    category: 'Film & anime',
    tabSection: 'library',
    learnersCount: '54.8K',
    commentsCount: 112,
    uploader: 'MandarinBean Story',
    createdAgo: '3h ago',
    tags: ['Beginner', 'Film & anime', 'Story', 'HSK1', 'HSK2'],
    subtitles: [
      {
        id: 'kz-1',
        index: 1,
        startTime: 0,
        endTime: 4.5,
        speaker: 'Narrator',
        speakerName: 'Người dẫn truyện (旁白)',
        hanzi: '突然，剑掉进水里了。',
        traditional: '突然，劍掉進水裏了。',
        pinyin: 'Tūrán, jiàn diào jìn shuǐ lǐ le.',
        vi: 'Đột nhiên, thanh kiếm rơi xuống nước.',
        en: 'Suddenly, the sword fell into the water.',
        clozeTarget: '突然',
        referencePitch: generateReferencePitchFromTones([1, 2, 4, 4, 4, 3, 3, 5], 6),
        tokens: [
          { hanzi: '突然', traditional: '突然', pinyin: 'tū rán', tones: [1, 2], hsk: 'HSK3', vi: 'đột nhiên', en: 'suddenly' },
          { hanzi: '剑', traditional: '劍', pinyin: 'jiàn', tones: [4], hsk: 'HSK4', vi: 'thanh kiếm', en: 'sword' },
          { hanzi: '掉进', traditional: '掉進', pinyin: 'diào jìn', tones: [4, 4], hsk: 'HSK3', vi: 'rơi vào', en: 'fell into' },
          { hanzi: '水里了', traditional: '水裏了', pinyin: 'shuǐ lǐ le', tones: [3, 3, 5], hsk: 'HSK1', vi: 'trong nước rồi', en: 'the water' }
        ]
      },
      {
        id: 'kz-2',
        index: 2,
        startTime: 4.5,
        endTime: 9.0,
        speaker: 'Narrator',
        speakerName: 'Người dẫn truyện (旁白)',
        hanzi: '他很着急，不知道该怎么办。',
        traditional: '他很着急，不知道該怎麼辦。',
        pinyin: 'Tā hěn zháojí, bù zhīdào gāi zěnme bàn.',
        vi: 'Anh ta rất lo lắng, không biết phải làm gì.',
        en: 'He was very anxious and did not know what to do.',
        clozeTarget: '怎么办',
        referencePitch: generateReferencePitchFromTones([1, 3, 2, 2, 4, 1, 4, 1, 3, 5, 4], 6),
        tokens: [
          { hanzi: '他', traditional: '他', pinyin: 'tā', tones: [1], hsk: 'HSK1', vi: 'anh ta', en: 'he' },
          { hanzi: '很着急', traditional: '很着急', pinyin: 'hěn zháo jí', tones: [3, 2, 2], hsk: 'HSK3', vi: 'rất lo lắng / sốt ruột', en: 'very anxious' },
          { hanzi: '不', traditional: '不', pinyin: 'bù', tones: [4], hsk: 'HSK1', vi: 'không', en: 'not' },
          { hanzi: '知道', traditional: '知道', pinyin: 'zhī dào', tones: [1, 4], hsk: 'HSK2', vi: 'biết', en: 'know' },
          { hanzi: '该', traditional: '該', pinyin: 'gāi', tones: [1], hsk: 'HSK3', vi: 'nên / phải', en: 'should' },
          { hanzi: '怎么办', traditional: '怎麼辦', pinyin: 'zěn me bàn', tones: [3, 5, 4], hsk: 'HSK2', vi: 'làm thế nào', en: 'what to do' }
        ]
      },
      {
        id: 'kz-3',
        index: 3,
        startTime: 9.0,
        endTime: 14.5,
        speaker: 'Narrator',
        speakerName: 'Người dẫn truyện (旁白)',
        hanzi: '他拿出刀子，在船上刻了一个记号。',
        traditional: '他拿出刀子，在船上刻了一個記號。',
        pinyin: 'Tā náchū dāozi, zài chuán shàng kè le yí gè jìhao.',
        vi: 'Anh ta lấy ra con dao, khắc một dấu trên thuyền.',
        en: 'He took out a knife and carved a mark on the boat.',
        clozeTarget: '记号',
        referencePitch: generateReferencePitchFromTones([1, 2, 1, 1, 5, 4, 2, 4, 4, 5, 2, 4, 4, 4], 5),
        tokens: [
          { hanzi: '他拿出', traditional: '他拿出', pinyin: 'tā ná chū', tones: [1, 2, 1], hsk: 'HSK2', vi: 'anh ta lấy ra', en: 'he took out' },
          { hanzi: '刀子', traditional: '刀子', pinyin: 'dāo zi', tones: [1, 5], hsk: 'HSK3', vi: 'con dao', en: 'knife' },
          { hanzi: '在船上', traditional: '在船上', pinyin: 'zài chuán shàng', tones: [4, 2, 4], hsk: 'HSK2', vi: 'ở trên thuyền', en: 'on the boat' },
          { hanzi: '刻了', traditional: '刻了', pinyin: 'kè le', tones: [4, 5], hsk: 'HSK4', vi: 'đã khắc', en: 'carved' },
          { hanzi: '一个记号', traditional: '一個記號', pinyin: 'yí gè jì hao', tones: [2, 4, 4, 4], hsk: 'HSK4', vi: 'một ký hiệu / dấu', en: 'a mark' }
        ]
      }
    ],
    vocabulary: [
      {
        id: 'kz-v1',
        hanzi: '着急',
        traditional: '着急',
        pinyin: 'zháo jí',
        tones: [2, 2],
        hsk: 'HSK3',
        pos: 'Tính từ / Động từ',
        vi: 'Lo lắng, sốt ruột',
        en: 'Anxious, worried',
        usageNoteVi: 'Phủ định: 别着急 (Đừng vội / Đừng lo).',
        usageNoteEn: 'Common phrase: 别着急 (Don’t worry).',
        exampleZh: '你别着急，我们慢慢找。',
        examplePinyin: 'Nǐ bié zháojí, wǒmen mànmàn zhǎo.',
        exampleVi: 'Bạn đừng lo lắng, chúng ta từ từ tìm.',
        exampleEn: 'Don’t worry, we will look slowly.'
      }
    ],
    quiz: [
      {
        id: 'kz-q1',
        questionIndex: 1,
        timestampSec: 4.5,
        promptZh: '剑掉进水里后，他怎么做了？',
        promptPinyin: 'Jiàn diào jìn shuǐ lǐ hòu, tā zěnme zuò le?',
        questionVi: 'Sau khi kiếm rơi xuống nước, anh ta đã làm gì?',
        questionEn: 'What did he do after the sword fell into the water?',
        options: [
          { label: 'A', zh: '在船上刻了一个记号', pinyin: 'Zài chuán shàng kè le yí gè jìhao', vi: 'Khắc một dấu trên thuyền', en: 'Carved a mark on the boat' },
          { label: 'B', zh: '立刻跳进水里', pinyin: 'Lìkè tiào jìn shuǐ lǐ', vi: 'Lập tức nhảy xuống nước', en: 'Jumped into the water immediately' }
        ],
        correctIndex: 0,
        explanationVi: 'Câu 3: “他拿出刀子，在船上刻了一个记号。”',
        explanationEn: 'Line 3 states he carved a mark on the boat.'
      }
    ],
    mindmap: {
      id: 'kz-root',
      labelZh: '刻舟求剑',
      labelPinyin: 'Kè zhōu qiú jiàn',
      labelVi: 'Khắc Chu Cầu Kiếm',
      color: '#7D9B3A',
      children: [
        { id: 'kz-n1', labelZh: '剑掉进水里', labelPinyin: 'Jiàn diào jìn shuǐ lǐ', labelVi: 'Kiếm rơi xuống nước', color: '#F59E0B' },
        { id: 'kz-n2', labelZh: '在船上刻记号', labelPinyin: 'Zài chuán shàng kè jìhao', labelVi: 'Khắc dấu trên thuyền', color: '#10B981' }
      ]
    },
    studyGuide: {
      summaryVi: 'Câu chuyện thành ngữ 刻舟求剑 phê phán sự cứng nhắc, không chịu thay đổi theo hoàn cảnh.',
      summaryEn: 'Classic idiom story illustrating the importance of adapting to changing circumstances.',
      segments: [
        { timeRange: '00:00 - 00:09', titleZh: '剑掉进水里', titleVi: 'Kiếm rơi xuống nước', keyTakeawayVi: 'Cách dùng phó từ 突然 và cấu trúc 不知道该怎么办.' }
      ],
      sentencePatterns: [
        {
          patternZh: '不知道 + 该 + 怎么办',
          pinyin: 'bù zhīdào gāi zěnme bàn',
          level: 'HSK2',
          explanationVi: 'Không biết nên làm thế nào / phải làm sao bây giờ.',
          explanationEn: 'Do not know what to do.',
          exampleZh: '他很着急，不知道该怎么办。',
          exampleVi: 'Anh ta rất lo lắng, không biết phải làm gì.'
        }
      ],
      usefulPhrases: [
        { phraseZh: '怎么办', pinyin: 'zěnme bàn', meaningVi: 'làm sao bây giờ', meaningEn: 'what to do', register: 'Thông dụng' }
      ],
      practiceIdeasVi: ['Luyện Shadowing câu số 2 với chữ 怎么办 (zěnme bàn).'],
      practiceIdeasEn: ['Shadow line 2 focusing on the tone transition of 怎么办.']
    }
  },
  {
    id: 'cmuwt83s12bsioh6lghbyq4ym',
    titleZh: 'HSK 1–2｜小蝌蚪找妈妈｜经典故事学中文',
    titleTraditional: 'HSK 1–2｜小蝌蚪找媽媽｜經典故事學中文',
    titlePinyin: 'Xiǎo kēdǒu zhǎo māma | Jīngdiǎn gùshi xué Zhōngwén',
    titleVi: 'HSK 1–2 | Nòng Nọc Nhỏ Tìm Mẹ | Học Tiếng Trung Qua Truyện Kể',
    titleEn: 'HSK 1–2 | Little Tadpoles Looking for Their Mother | Learn Chinese Through Stories',
    descriptionVi: 'Câu chuyện kinh điển giúp luyện phát âm thanh điệu HSK 1-2, từ vựng miêu tả ngoại hình và mẫu câu hội thoại hỏi thăm tự nhiên.',
    descriptionEn: 'Classic Chinese story for mastering HSK 1-2 tones, appearance descriptions, and polite inquiry dialogues.',
    youtubeId: '7fV7EER3mdY',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnailUrl: 'https://i.ytimg.com/vi/7fV7EER3mdY/hqdefault.jpg',
    durationSeconds: 902,
    durationLabel: '15:02',
    hskLevel: 'HSK1',
    hskBadge: 'HSK 1-2',
    category: 'Film & anime',
    tabSection: 'library',
    learnersCount: '20.7K',
    commentsCount: 48,
    uploader: 'Liulián Story Studio',
    createdAgo: '9h ago',
    tags: ['Beginner', 'Film & anime', 'Story', 'HSK1', 'HSK2'],
    subtitles: [
      {
        id: 'sub-1',
        index: 1,
        startTime: 0,
        endTime: 4.5,
        speaker: 'Narrator',
        speakerName: 'Người dẫn truyện (旁白)',
        hanzi: '今天的故事是小蝌蚪找妈妈。',
        traditional: '今天的故事是小蝌蚪找媽媽。',
        pinyin: 'Jīntiān de gùshi shì xiǎo kēdǒu zhǎo māma.',
        vi: 'Câu chuyện hôm nay là Nòng nọc nhỏ đi tìm mẹ.',
        en: "Today's story is Little Tadpoles Looking for Their Mother.",
        clozeTarget: '故事',
        referencePitch: generateReferencePitchFromTones([1, 1, 5, 4, 5, 4, 3, 1, 3, 3, 1, 5], 6),
        tokens: [
          { hanzi: '今天', traditional: '今天', pinyin: 'jīn tiān', tones: [1, 1], hsk: 'HSK1', vi: 'hôm nay', en: 'today' },
          { hanzi: '的', traditional: '的', pinyin: 'de', tones: [5], hsk: 'HSK1', vi: 'của (trợ từ)', en: 'possessive particle' },
          { hanzi: '故事', traditional: '故事', pinyin: 'gù shi', tones: [4, 5], hsk: 'HSK3', vi: 'câu chuyện', en: 'story' },
          { hanzi: '是', traditional: '是', pinyin: 'shì', tones: [4], hsk: 'HSK1', vi: 'là', en: 'is / to be' },
          { hanzi: '小蝌蚪', traditional: '小蝌蚪', pinyin: 'xiǎo kē dǒu', tones: [3, 1, 3], hsk: 'HSK2', vi: 'nòng nọc nhỏ', en: 'little tadpole' },
          { hanzi: '找', traditional: '找', pinyin: 'zhǎo', tones: [3], hsk: 'HSK2', vi: 'tìm kiếm', en: 'to look for' },
          { hanzi: '妈妈', traditional: '媽媽', pinyin: 'mā ma', tones: [1, 5], hsk: 'HSK1', vi: 'mẹ', en: 'mother' }
        ]
      },
      {
        id: 'sub-2',
        index: 2,
        startTime: 4.5,
        endTime: 9.2,
        speaker: 'Narrator',
        speakerName: 'Người dẫn truyện (旁白)',
        hanzi: '暖和的春天来了，池塘里有一群小蝌蚪。',
        traditional: '暖和的春天來了，池塘裏有一羣小蝌蚪。',
        pinyin: 'Nuǎnhuo de chūntiān lái le, chítáng lǐ yǒu yì qún xiǎo kēdǒu.',
        vi: 'Mùa xuân ấm áp đã đến, trong ao có một đàn nòng nọc nhỏ.',
        en: 'Warm spring has come, and there is a group of little tadpoles in the pond.',
        clozeTarget: '春天',
        referencePitch: generateReferencePitchFromTones([3, 5, 5, 1, 1, 2, 5, 2, 2, 3, 3, 4, 2, 3, 1, 3], 5),
        tokens: [
          { hanzi: '暖和', traditional: '暖和', pinyin: 'nuǎn huo', tones: [3, 5], hsk: 'HSK2', vi: 'ấm áp', en: 'warm' },
          { hanzi: '的', traditional: '的', pinyin: 'de', tones: [5], hsk: 'HSK1', vi: 'trợ từ định ngữ', en: 'modifier particle' },
          { hanzi: '春天', traditional: '春天', pinyin: 'chūn tiān', tones: [1, 1], hsk: 'HSK2', vi: 'mùa xuân', en: 'spring' },
          { hanzi: '来了', traditional: '來了', pinyin: 'lái le', tones: [2, 5], hsk: 'HSK1', vi: 'đã đến rồi', en: 'has arrived' },
          { hanzi: '池塘', traditional: '池塘', pinyin: 'chí táng', tones: [2, 2], hsk: 'HSK4', vi: 'ao nước', en: 'pond' },
          { hanzi: '里', traditional: '裏', pinyin: 'lǐ', tones: [3], hsk: 'HSK1', vi: 'bên trong', en: 'inside' },
          { hanzi: '有', traditional: '有', pinyin: 'yǒu', tones: [3], hsk: 'HSK1', vi: 'có', en: 'there is / have' },
          { hanzi: '一群', traditional: '一羣', pinyin: 'yì qún', tones: [4, 2], hsk: 'HSK3', vi: 'một đàn / một nhóm', en: 'a group of' },
          { hanzi: '小蝌蚪', traditional: '小蝌蚪', pinyin: 'xiǎo kē dǒu', tones: [3, 1, 3], hsk: 'HSK2', vi: 'nòng nọc nhỏ', en: 'little tadpoles' }
        ]
      },
      {
        id: 'sub-3',
        index: 3,
        startTime: 9.2,
        endTime: 14.0,
        speaker: 'A',
        speakerName: 'Nòng nọc nhỏ (小蝌蚪)',
        hanzi: '鸭妈妈您好，请问您看见我们的妈妈了吗？',
        traditional: '鴨媽媽您好，請問您看見我們的媽媽了嗎？',
        pinyin: 'Yā māma nínhǎo, qǐngwèn nín kànjiàn wǒmen de māma le ma?',
        vi: 'Chào cô Vịt mẹ, xin hỏi cô có nhìn thấy mẹ của chúng cháu không ạ?',
        en: 'Hello Mother Duck, excuse me, have you seen our mother?',
        clozeTarget: '请问',
        referencePitch: generateReferencePitchFromTones([1, 1, 5, 2, 3, 3, 4, 2, 4, 4, 3, 5, 5, 1, 5, 5, 5], 5),
        tokens: [
          { hanzi: '鸭妈妈', traditional: '鴨媽媽', pinyin: 'yā mā ma', tones: [1, 1, 5], hsk: 'HSK2', vi: 'Vịt mẹ', en: 'Mother Duck' },
          { hanzi: '您好', traditional: '您好', pinyin: 'nín hǎo', tones: [2, 3], hsk: 'HSK1', vi: 'xin chào (kính ngữ)', en: 'hello (polite)' },
          { hanzi: '请问', traditional: '請問', pinyin: 'qǐng wèn', tones: [3, 4], hsk: 'HSK1', vi: 'xin hỏi', en: 'excuse me / may I ask' },
          { hanzi: '您', traditional: '您', pinyin: 'nín', tones: [2], hsk: 'HSK2', vi: 'ngài / cô / bác', en: 'you (polite)' },
          { hanzi: '看见', traditional: '看見', pinyin: 'kàn jiàn', tones: [4, 4], hsk: 'HSK1', vi: 'nhìn thấy', en: 'to see' },
          { hanzi: '我们', traditional: '我們', pinyin: 'wǒ men', tones: [3, 5], hsk: 'HSK1', vi: 'chúng tôi / chúng cháu', en: 'we / us' },
          { hanzi: '的', traditional: '的', pinyin: 'de', tones: [5], hsk: 'HSK1', vi: 'của', en: 'of' },
          { hanzi: '妈妈', traditional: '媽媽', pinyin: 'mā ma', tones: [1, 5], hsk: 'HSK1', vi: 'mẹ', en: 'mother' },
          { hanzi: '了吗', traditional: '了嗎', pinyin: 'le ma', tones: [5, 5], hsk: 'HSK1', vi: 'rồi chưa?', en: 'question particle' }
        ]
      },
      {
        id: 'sub-4',
        index: 4,
        startTime: 14.0,
        endTime: 19.5,
        speaker: 'B',
        speakerName: 'Vịt mẹ (鸭妈妈)',
        hanzi: '你们的妈妈有两只大眼睛，嘴巴又宽又大。',
        traditional: '你們的媽媽有兩隻大眼睛，嘴巴又寬又大。',
        pinyin: 'Nǐmen de māma yǒu liǎng zhī dà yǎnjing, zuǐba yòu kuān yòu dà.',
        vi: 'Mẹ của các cháu có hai con mắt to, cái miệng vừa rộng vừa lớn.',
        en: 'Your mother has two big eyes, and her mouth is both wide and big.',
        clozeTarget: '眼睛',
        referencePitch: generateReferencePitchFromTones([3, 5, 5, 1, 5, 3, 3, 1, 4, 3, 5, 3, 5, 4, 1, 4, 4], 5),
        tokens: [
          { hanzi: '你们', traditional: '你們', pinyin: 'nǐ men', tones: [3, 5], hsk: 'HSK1', vi: 'các bạn / các cháu', en: 'you (plural)' },
          { hanzi: '的', traditional: '的', pinyin: 'de', tones: [5], hsk: 'HSK1', vi: 'của', en: 'of' },
          { hanzi: '妈妈', traditional: '媽媽', pinyin: 'mā ma', tones: [1, 5], hsk: 'HSK1', vi: 'mẹ', en: 'mother' },
          { hanzi: '有', traditional: '有', pinyin: 'yǒu', tones: [3], hsk: 'HSK1', vi: 'có', en: 'has' },
          { hanzi: '两只', traditional: '兩隻', pinyin: 'liǎng zhī', tones: [3, 1], hsk: 'HSK2', vi: 'hai chiếc / hai con', en: 'two (measure word)' },
          { hanzi: '大眼睛', traditional: '大眼睛', pinyin: 'dà yǎn jing', tones: [4, 3, 5], hsk: 'HSK2', vi: 'đôi mắt to', en: 'big eyes' },
          { hanzi: '嘴巴', traditional: '嘴巴', pinyin: 'zuǐ ba', tones: [3, 5], hsk: 'HSK3', vi: 'cái miệng', en: 'mouth' },
          { hanzi: '又宽又大', traditional: '又寬又大', pinyin: 'yòu kuān yòu dà', tones: [4, 1, 4, 4], hsk: 'HSK3', vi: 'vừa rộng vừa to', en: 'both wide and big' }
        ]
      },
      {
        id: 'sub-5',
        index: 5,
        startTime: 19.5,
        endTime: 25.0,
        speaker: 'A',
        speakerName: 'Nòng nọc nhỏ (小蝌蚪)',
        hanzi: '大鱼姐姐，您的眼睛这么大，您是我们的妈妈吗？',
        traditional: '大魚姐姐，您的眼睛這麼大，您是我們的媽媽嗎？',
        pinyin: 'Dà yú jiějie, nín de yǎnjing zhème dà, nín shì wǒmen de māma ma?',
        vi: 'Chị Cá lớn ơi, mắt của chị to thế này, chị có phải là mẹ của chúng em không?',
        en: 'Sister Big Fish, your eyes are so big, are you our mother?',
        clozeTarget: '这么',
        referencePitch: generateReferencePitchFromTones([4, 2, 3, 5, 2, 5, 3, 5, 4, 5, 4, 2, 4, 3, 5, 5, 1, 5, 5], 5),
        tokens: [
          { hanzi: '大鱼', traditional: '大魚', pinyin: 'dà yú', tones: [4, 2], hsk: 'HSK2', vi: 'cá lớn', en: 'big fish' },
          { hanzi: '姐姐', traditional: '姐姐', pinyin: 'jiě jie', tones: [3, 5], hsk: 'HSK1', vi: 'chị gái', en: 'older sister' },
          { hanzi: '您的', traditional: '您的', pinyin: 'nín de', tones: [2, 5], hsk: 'HSK2', vi: 'của chị (lịch sự)', en: 'your (polite)' },
          { hanzi: '眼睛', traditional: '眼睛', pinyin: 'yǎn jing', tones: [3, 5], hsk: 'HSK2', vi: 'đôi mắt', en: 'eyes' },
          { hanzi: '这么大', traditional: '這麼大', pinyin: 'zhè me dà', tones: [4, 5, 4], hsk: 'HSK2', vi: 'to như thế này', en: 'so big' },
          { hanzi: '您是', traditional: '您是', pinyin: 'nín shì', tones: [2, 4], hsk: 'HSK1', vi: 'chị có phải là', en: 'are you' },
          { hanzi: '我们的', traditional: '我們的', pinyin: 'wǒ men de', tones: [3, 5, 5], hsk: 'HSK1', vi: 'của chúng em', en: 'our' },
          { hanzi: '妈妈吗', traditional: '媽媽嗎', pinyin: 'mā ma ma', tones: [1, 5, 5], hsk: 'HSK1', vi: 'mẹ không?', en: 'mother?' }
        ]
      },
      {
        id: 'sub-6',
        index: 6,
        startTime: 25.0,
        endTime: 31.0,
        speaker: 'B',
        speakerName: 'Ếch mẹ (青蛙妈妈)',
        hanzi: '孩子们，我就是你们的青蛙妈妈呀！',
        traditional: '孩子們，我就是你們的青蛙媽媽呀！',
        pinyin: 'Háizimen, wǒ jiùshì nǐmen de qīngwā māma ya!',
        vi: 'Các con ơi, mẹ chính là mẹ Ếch của các con đây!',
        en: 'Children, I am indeed your Mother Frog!',
        clozeTarget: '就是',
        referencePitch: generateReferencePitchFromTones([2, 5, 5, 3, 4, 4, 3, 5, 5, 1, 1, 1, 5, 5], 5),
        tokens: [
          { hanzi: '孩子们', traditional: '孩子們', pinyin: 'hái zi men', tones: [2, 5, 5], hsk: 'HSK2', vi: 'các con / bọn trẻ', en: 'children' },
          { hanzi: '我', traditional: '我', pinyin: 'wǒ', tones: [3], hsk: 'HSK1', vi: 'tôi / mẹ', en: 'I' },
          { hanzi: '就是', traditional: '就是', pinyin: 'jiù shì', tones: [4, 4], hsk: 'HSK2', vi: 'chính là', en: 'is precisely / indeed' },
          { hanzi: '你们的', traditional: '你們的', pinyin: 'nǐ men de', tones: [3, 5, 5], hsk: 'HSK1', vi: 'của các con', en: 'your' },
          { hanzi: '青蛙', traditional: '青蛙', pinyin: 'qīng wā', tones: [1, 1], hsk: 'HSK3', vi: 'con ếch', en: 'frog' },
          { hanzi: '妈妈呀', traditional: '媽媽呀', pinyin: 'mā ma ya', tones: [1, 5, 5], hsk: 'HSK1', vi: 'mẹ đây!', en: 'mother!' }
        ]
      }
    ],
    vocabulary: [
      {
        id: 'v-1',
        hanzi: '故事',
        traditional: '故事',
        pinyin: 'gù shi',
        tones: [4, 5],
        hsk: 'HSK3',
        pos: 'Danh từ (名词)',
        vi: 'Câu chuyện, truyện kể',
        en: 'Story, tale, narrative',
        usageNoteVi: 'Chữ 事 đọc thanh nhẹ (shi) khi ghép trong từ 故事. Lượng từ thường dùng: 一个故事 (một câu chuyện).',
        usageNoteEn: '事 is pronounced in neutral tone (shi). Common measure word: 个 (gè) or 段 (duàn).',
        exampleZh: '睡前妈妈给我讲了一个有趣的故事。',
        examplePinyin: 'Shuìqián māma gěi wǒ jiǎng le yí gè yǒuqù de gùshi.',
        exampleVi: 'Trước khi ngủ mẹ kể cho tôi nghe một câu chuyện thú vị.',
        exampleEn: 'Before bed, mom told me an interesting story.'
      },
      {
        id: 'v-2',
        hanzi: '暖和',
        traditional: '暖和',
        pinyin: 'nuǎn huo',
        tones: [3, 5],
        hsk: 'HSK2',
        pos: 'Tính từ (形容词)',
        vi: 'Ấm áp (thời tiết, chăn đệm)',
        en: 'Warm, nice and warm',
        usageNoteVi: 'Chữ 和 trong từ này đọc là "huo" (thanh nhẹ), không đọc là "hé".',
        usageNoteEn: 'Notice the polyphone 和 is read as "huo" (neutral tone) here, not "hé".',
        exampleZh: '春天来了，天气越来越暖和了。',
        examplePinyin: 'Chūntiān lái le, tiānqì yuèláiyuè nuǎnhuo le.',
        exampleVi: 'Mùa xuân đến rồi, thời tiết càng ngày càng ấm áp.',
        exampleEn: 'Spring has come, and the weather is getting warmer and warmer.'
      },
      {
        id: 'v-3',
        hanzi: '请问',
        traditional: '請問',
        pinyin: 'qǐng wèn',
        tones: [3, 4],
        hsk: 'HSK1',
        pos: 'Động từ礼貌 (礼貌用语)',
        vi: 'Xin hỏi (mở đầu câu hỏi lịch sự)',
        en: 'Excuse me, may I ask...',
        usageNoteVi: 'Đặt ở đầu câu trước khi hỏi đường hoặc hỏi thông tin người lạ.',
        usageNoteEn: 'Used at the start of a question to politely ask for information.',
        exampleZh: '请问，去北京大学的地铁站在哪儿？',
        examplePinyin: 'Qǐngwèn, qù Běijīng Dàxué de dìtiězhàn zài nǎr?',
        exampleVi: 'Xin hỏi, trạm tàu điện ngầm đi Đại học Bắc Kinh ở đâu ạ?',
        exampleEn: 'Excuse me, where is the subway station to Peking University?'
      },
      {
        id: 'v-4',
        hanzi: '眼睛',
        traditional: '眼睛',
        pinyin: 'yǎn jing',
        tones: [3, 5],
        hsk: 'HSK2',
        pos: 'Danh từ (名词)',
        vi: 'Đôi mắt, con mắt',
        en: 'Eye, eyes',
        usageNoteVi: 'Lượng từ cho mắt là 只 (zhī) hoặc 双 (shuāng - đôi mắt).',
        usageNoteEn: 'Measure word: 只 (zhī) for one/two eyes, or 双 (shuāng) for a pair of eyes.',
        exampleZh: '她有一双又大又亮的眼睛。',
        examplePinyin: 'Tā yǒu yì shuāng yòu dà yòu liàng de yǎnjing.',
        exampleVi: 'Cô ấy có một đôi mắt vừa to vừa sáng.',
        exampleEn: 'She has a pair of big and bright eyes.'
      },
      {
        id: 'v-5',
        hanzi: '又…又…',
        traditional: '又…又…',
        pinyin: 'yòu ... yòu ...',
        tones: [4, 4],
        hsk: 'HSK3',
        pos: 'Cấu trúc ngữ pháp (固定结构)',
        vi: 'Vừa... vừa... (hai tính chất cùng tồn tại)',
        en: 'Both... and...',
        usageNoteVi: 'Kết nối 2 tính từ hoặc động từ cùng hướng tích cực hoặc tiêu cực (VD: 又宽又大, 又香又甜).',
        usageNoteEn: 'Connects two parallel adjectives or verbs of similar sentiment.',
        exampleZh: '这个榴莲又香又甜，太好吃了！',
        examplePinyin: 'Zhège liúlián yòu xiāng yòu tián, tài hǎochī le!',
        exampleVi: 'Trái sầu riêng này vừa thơm vừa ngọt, ngon quá đi!',
        exampleEn: 'This durian is both fragrant and sweet, so delicious!'
      }
    ],
    quiz: [
      {
        id: 'q-1',
        questionIndex: 1,
        timestampSec: 2,
        promptZh: '今天的故事是关于谁的？',
        promptPinyin: 'Jīntiān de gùshi shì guānyú shéi de?',
        questionVi: 'Câu chuyện hôm nay nói về ai?',
        questionEn: 'Who is today’s story about?',
        options: [
          { label: 'A', zh: '小蝌蚪找妈妈', pinyin: 'Xiǎo kēdǒu zhǎo māma', vi: 'Nòng nọc nhỏ tìm mẹ', en: 'Little tadpoles looking for their mother' },
          { label: 'B', zh: '小鸭子学游泳', pinyin: 'Xiǎo yāzi xué yóuyǒng', vi: 'Vịt con học bơi', en: 'Little duckling learning to swim' },
          { label: 'C', zh: '大鱼找朋友', pinyin: 'Dà yú zhǎo péngyou', vi: 'Cá lớn tìm bạn', en: 'Big fish looking for friends' },
          { label: 'D', zh: '乌龟赛跑', pinyin: 'Wūguī sàipǎo', vi: 'Rùa chạy đua', en: 'Turtle racing' }
        ],
        correctIndex: 0,
        explanationVi: 'Ngay câu đầu tiên: “今天的故事是小蝌蚪找妈妈。”',
        explanationEn: 'Stated in line 1: "今天的故事是小蝌蚪找妈妈。"'
      },
      {
        id: 'q-2',
        questionIndex: 2,
        timestampSec: 15,
        promptZh: '鸭妈妈说小蝌蚪的妈妈长什么样？',
        promptPinyin: 'Yā māma shuō xiǎo kēdǒu de māma zhǎng shénme yàng?',
        questionVi: 'Vịt mẹ miêu tả mẹ của nòng nọc nhỏ trông như thế nào?',
        questionEn: 'How did Mother Duck describe the tadpoles’ mother?',
        options: [
          { label: 'A', zh: '长耳朵，短尾巴', pinyin: 'Cháng ěrduo, duǎn wěiba', vi: 'Tai dài, đuôi ngắn', en: 'Long ears, short tail' },
          { label: 'B', zh: '两只大眼睛，嘴巴又宽又大', pinyin: 'Liǎng zhī dà yǎnjing, zuǐba yòu kuān yòu dà', vi: 'Hai mắt to, miệng vừa rộng vừa lớn', en: 'Two big eyes, mouth both wide and big' },
          { label: 'C', zh: '没有腿，长尾巴', pinyin: 'Méiyǒu tuǐ, cháng wěiba', vi: 'Không có chân, đuôi dài', en: 'No legs, long tail' },
          { label: 'D', zh: '黄色的羽毛', pinyin: 'Huángsè de yǔmáo', vi: 'Bộ lông màu vàng', en: 'Yellow feathers' }
        ],
        correctIndex: 1,
        explanationVi: 'Câu số 4: “你们的妈妈有两只大眼睛，嘴巴又宽又大。”',
        explanationEn: 'Line 4 clearly describes two big eyes and a wide, large mouth.'
      },
      {
        id: 'q-3',
        questionIndex: 3,
        timestampSec: 26,
        promptZh: '小蝌蚪真正的妈妈是谁？',
        promptPinyin: 'Xiǎo kēdǒu zhēnzhèng de māma shì shéi?',
        questionVi: 'Mẹ thật sự của đàn nòng nọc nhỏ là ai?',
        questionEn: 'Who is the real mother of the little tadpoles?',
        options: [
          { label: 'A', zh: '鸭妈妈', pinyin: 'Yā māma', vi: 'Vịt mẹ', en: 'Mother Duck' },
          { label: 'B', zh: '大鱼姐姐', pinyin: 'Dà yú jiějie', vi: 'Chị Cá lớn', en: 'Sister Big Fish' },
          { label: 'C', zh: '青蛙妈妈', pinyin: 'Qīngwā māma', vi: 'Ếch mẹ', en: 'Mother Frog' },
          { label: 'D', zh: '乌龟阿姨', pinyin: 'Wūguī āyí', vi: 'Dì Rùa', en: 'Aunt Turtle' }
        ],
        correctIndex: 2,
        explanationVi: 'Câu số 6: “孩子们，我就是你们的青蛙妈妈呀！”',
        explanationEn: 'Line 6: Mother Frog confirms she is their mother.'
      }
    ],
    mindmap: {
      id: 'root',
      labelZh: '小蝌蚪找妈妈',
      labelPinyin: 'Xiǎo kēdǒu zhǎo māma',
      labelVi: 'Nòng Nọc Nhỏ Tìm Mẹ',
      color: '#7D9B3A',
      children: [
        {
          id: 'node-bg',
          labelZh: '故事背景 (Bối cảnh)',
          labelPinyin: 'Gùshi bèijǐng',
          labelVi: 'Mùa xuân ấm áp trong ao',
          color: '#F59E0B',
          children: [
            { id: 'bg-1', labelZh: '暖和的春天', labelPinyin: 'Nuǎnhuo de chūntiān', labelVi: 'Mùa xuân ấm áp', color: '#D97706' },
            { id: 'bg-2', labelZh: '池塘里一群小蝌蚪', labelPinyin: 'Chítáng lǐ yì qún', labelVi: 'Đàn nòng nọc trong ao', color: '#D97706' }
          ]
        },
        {
          id: 'node-clues',
          labelZh: '外貌特征 (Đặc điểm)',
          labelPinyin: 'Wàimào tèzhēng',
          labelVi: 'Manh mối nhận diện mẹ',
          color: '#10B981',
          children: [
            { id: 'cl-1', labelZh: '两只大眼睛', labelPinyin: 'Liǎng zhī dà yǎnjing', labelVi: 'Hai con mắt to', color: '#059669' },
            { id: 'cl-2', labelZh: '嘴巴又宽又大', labelPinyin: 'Zuǐba yòu kuān yòu dà', labelVi: 'Miệng vừa rộng vừa to', color: '#059669' }
          ]
        },
        {
          id: 'node-dialog',
          labelZh: '礼貌问路 (Hỏi thăm)',
          labelPinyin: 'Lǐmào wènlù',
          labelVi: 'Mẫu câu giao tiếp lịch sự',
          color: '#6366F1',
          children: [
            { id: 'dg-1', labelZh: '您好，请问…', labelPinyin: 'Nínhǎo, qǐngwèn...', labelVi: 'Xin chào, xin hỏi...', color: '#4F46E5' },
            { id: 'dg-2', labelZh: '我就是青蛙妈妈', labelPinyin: 'Wǒ jiùshì qīngwā māma', labelVi: 'Mẹ chính là Ếch mẹ', color: '#4F46E5' }
          ]
        }
      ]
    },
    studyGuide: {
      summaryVi: 'Bài học xoay quanh hành trình đàn nòng nọc nhỏ đi tìm mẹ khi mùa xuân ấm áp về. Qua cuộc trò chuyện với Vịt mẹ, Cá lớn và Ếch mẹ, người học nắm vững cách chào hỏi kính ngữ (您好, 请问), lượng từ chỉ động vật (群, 只) và cấu trúc miêu tả song song (又…又…).',
      summaryEn: 'This lesson follows little tadpoles searching for their mother in warm spring. Learners practice polite inquiries (您好, 请问), animal measure words (群, 只), and parallel descriptive structures (又…又…).',
      segments: [
        { timeRange: '00:00 - 00:09', titleZh: '春天的池塘', titleVi: 'Bối cảnh mùa xuân ở ao nước', keyTakeawayVi: 'Từ vựng thời tiết (暖和, 春天) và câu tồn hiện với 有.' },
        { timeRange: '00:09 - 00:19', titleZh: '向鸭妈妈问路', titleVi: 'Hỏi thăm Vịt mẹ', keyTakeawayVi: 'Cách dùng kính ngữ 您, 请问 và miêu tả bộ phận cơ thể.' },
        { timeRange: '00:19 - 00:31', titleZh: '误认大鱼与找到青蛙妈妈', titleVi: 'Nhận nhầm Cá lớn & gặp Ếch mẹ', keyTakeawayVi: 'Phó từ chỉ mức độ 这么 và cấu trúc nhấn mạnh 就是.' }
      ],
      sentencePatterns: [
        {
          patternZh: '又 + Adj1 + 又 + Adj2',
          pinyin: 'yòu ... yòu ...',
          level: 'HSK3',
          explanationVi: 'Biểu thị hai đặc điểm hoặc trạng thái cùng tồn tại trên một sự vật (Vừa... vừa...).',
          explanationEn: 'Indicates two qualities existing simultaneously (Both... and...).',
          exampleZh: '嘴巴又宽又大。',
          exampleVi: 'Cái miệng vừa rộng vừa lớn.'
        },
        {
          patternZh: '请问，您 + Verb + 了吗？',
          pinyin: 'Qǐngwèn, nín ... le ma?',
          level: 'HSK1',
          explanationVi: 'Mẫu câu hỏi lịch sự dùng kính ngữ 您 để hỏi xem đối phương đã làm/thấy việc gì chưa.',
          explanationEn: 'Polite question pattern asking if the listener has done/seen something.',
          exampleZh: '请问您看见我们的妈妈了吗？',
          exampleVi: 'Xin hỏi cô có nhìn thấy mẹ của chúng cháu không ạ?'
        },
        {
          patternZh: 'Noun + 里 + 有 + Số lượng + Danh từ',
          pinyin: '... lǐ yǒu ...',
          level: 'HSK1',
          explanationVi: 'Câu tồn hiện diễn tả bên trong một địa điểm có sự vật gì.',
          explanationEn: 'Existential sentence stating what exists inside a place.',
          exampleZh: '池塘里有一群小蝌蚪。',
          exampleVi: 'Trong ao có một đàn nòng nọc nhỏ.'
        }
      ],
      usefulPhrases: [
        { phraseZh: '暖和的春天', pinyin: 'nuǎnhuo de chūntiān', meaningVi: 'mùa xuân ấm áp', meaningEn: 'warm spring', register: 'Thông dụng' },
        { phraseZh: '请问您看见…了吗？', pinyin: 'qǐngwèn nín kànjiàn ... le ma?', meaningVi: 'xin hỏi ngài có thấy... không?', meaningEn: 'excuse me, have you seen...?', register: 'Lịch sự' },
        { phraseZh: '我就是…', pinyin: 'wǒ jiùshì ...', meaningVi: 'tôi chính là...', meaningEn: 'I am indeed...', register: 'Nhấn mạnh' }
      ],
      practiceIdeasVi: [
        'Bật chế độ Auto-Shadowing và chú ý biến điệu thanh 3 ở cụm "您好 (nín hǎo)" và "小蝌蚪 (xiǎo kēdǒu)".',
        'Chuyển sang chế độ Roleplay Duet: Đóng vai Nòng nọc nhỏ (Vai A) để hỏi thăm Vịt mẹ (Vai B).',
        'Dùng cấu trúc 又…又… đặt 3 câu miêu tả món ăn hoặc trái sầu riêng bạn yêu thích.'
      ],
      practiceIdeasEn: [
        'Run Auto-Shadowing and watch the 3rd-tone sandhi curve on 小蝌蚪.',
        'Switch to Roleplay Duet mode and play Role A (Little Tadpole).',
        'Make 3 sentences using 又…又… to describe your favorite food.'
      ]
    }
  },
  {
    id: 'cmwvk7qp2048lerulaxpn2a1t',
    titleZh: 'HSK 3–4｜一个人在大城市生活｜中文播客慢速跟读',
    titleTraditional: 'HSK 3–4｜一個人在大城市生活｜中文播客慢速跟讀',
    titlePinyin: 'Yí gè rén zài dà chéngshì shēnghuó | Zhōngwén bōkè mànsù gēndú',
    titleVi: 'HSK 3–4 | Sống Một Mình Ở Thành Phố Lớn | Podcast Luyện Shadowing',
    titleEn: 'HSK 3–4 | Living Alone in a Big City | Mandarin Podcast Shadowing',
    descriptionVi: 'Podcast tâm sự chân thực về nhịp sống, áp lực công việc và niềm vui tự do khi sống một mình tại Thượng Hải. Cực chuẩn để luyện ngữ điệu tự nhiên.',
    descriptionEn: 'Authentic Mandarin podcast discussing work pressure, freedom, and daily life living alone in Shanghai.',
    youtubeId: 'fP2WVeMxRJE',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnailUrl: 'https://i.ytimg.com/vi/fP2WVeMxRJE/hqdefault.jpg',
    durationSeconds: 1075,
    durationLabel: '17:55',
    hskLevel: 'HSK3',
    hskBadge: 'HSK 3-4',
    category: 'Podcast',
    tabSection: 'library',
    learnersCount: '18.4K',
    commentsCount: 62,
    uploader: 'Liulián Podcast FM',
    createdAgo: '1d ago',
    tags: ['Podcast', 'Work', 'Culture', 'HSK3', 'HSK4'],
    subtitles: [
      {
        id: 'city-1',
        index: 1,
        startTime: 0,
        endTime: 5.2,
        speaker: 'A',
        speakerName: 'Lâm Lâm (林琳 - Host)',
        hanzi: '很多人问我，一个人在大城市生活会不会觉得孤单？',
        traditional: '很多人問我，一個人在大城市生活會不會覺得孤單？',
        pinyin: 'Hěn duō rén wèn wǒ, yí gè rén zài dà chéngshì shēnghuó huì bú huì juéde gūdān?',
        vi: 'Rất nhiều người hỏi tôi, sống một mình ở thành phố lớn có cảm thấy cô đơn không?',
        en: 'Many people ask me whether living alone in a big city feels lonely.',
        clozeTarget: '孤单',
        referencePitch: generateReferencePitchFromTones([3, 1, 2, 4, 3, 2, 4, 2, 4, 4, 2, 4, 1, 2, 4, 2, 4, 2, 5, 1, 1], 4),
        tokens: [
          { hanzi: '很多人', traditional: '很多人', pinyin: 'hěn duō rén', tones: [3, 1, 2], hsk: 'HSK1', vi: 'rất nhiều người', en: 'many people' },
          { hanzi: '问我', traditional: '問我', pinyin: 'wèn wǒ', tones: [4, 3], hsk: 'HSK1', vi: 'hỏi tôi', en: 'ask me' },
          { hanzi: '一个人', traditional: '一個人', pinyin: 'yí gè rén', tones: [2, 4, 2], hsk: 'HSK2', vi: 'một mình', en: 'alone / by oneself' },
          { hanzi: '在大城市', traditional: '在大城市', pinyin: 'zài dà chéng shì', tones: [4, 4, 2, 4], hsk: 'HSK3', vi: 'ở thành phố lớn', en: 'in a big city' },
          { hanzi: '生活', traditional: '生活', pinyin: 'shēng huó', tones: [1, 2], hsk: 'HSK3', vi: 'sống / cuộc sống', en: 'to live / life' },
          { hanzi: '会不会', traditional: '會不會', pinyin: 'huì bú huì', tones: [4, 2, 4], hsk: 'HSK2', vi: 'có... hay không', en: 'will or will not' },
          { hanzi: '觉得', traditional: '覺得', pinyin: 'jué de', tones: [2, 5], hsk: 'HSK2', vi: 'cảm thấy', en: 'to feel' },
          { hanzi: '孤单', traditional: '孤單', pinyin: 'gū dān', tones: [1, 1], hsk: 'HSK4', vi: 'cô đơn', en: 'lonely' }
        ]
      },
      {
        id: 'city-2',
        index: 2,
        startTime: 5.2,
        endTime: 10.8,
        speaker: 'B',
        speakerName: 'A Minh (阿明 - Guest)',
        hanzi: '说实话，刚搬来上海的时候，下班回家确实有点不习惯。',
        traditional: '說實話，剛搬來上海的時候，下班回家確實有點不習慣。',
        pinyin: 'Shuō shíhuà, gāng bānlái Shànghǎi de shíhou, xiàbān huíjiā quèshí yǒudiǎn bù xíguàn.',
        vi: 'Nói thật lòng, lúc mới chuyển đến Thượng Hải, tan làm về nhà quả thực có chút chưa quen.',
        en: 'To tell the truth, when I first moved to Shanghai, going home after work really felt a bit unfamiliar.',
        clozeTarget: '习惯',
        referencePitch: generateReferencePitchFromTones([1, 2, 4, 1, 1, 2, 4, 3, 5, 2, 5, 4, 1, 2, 1, 4, 2, 2, 3, 4, 2, 4], 4),
        tokens: [
          { hanzi: '说实话', traditional: '說實話', pinyin: 'shuō shí huà', tones: [1, 2, 4], hsk: 'HSK4', vi: 'nói thật lòng', en: 'to be honest' },
          { hanzi: '刚搬来', traditional: '剛搬來', pinyin: 'gāng bān lái', tones: [1, 1, 2], hsk: 'HSK3', vi: 'vừa mới chuyển đến', en: 'just moved to' },
          { hanzi: '上海', traditional: '上海', pinyin: 'Shàng hǎi', tones: [4, 3], hsk: 'HSK2', vi: 'Thượng Hải', en: 'Shanghai' },
          { hanzi: '的时候', traditional: '的時候', pinyin: 'de shí hou', tones: [5, 2, 5], hsk: 'HSK2', vi: 'khi / lúc', en: 'when' },
          { hanzi: '下班回家', traditional: '下班回家', pinyin: 'xià bān huí jiā', tones: [4, 1, 2, 1], hsk: 'HSK2', vi: 'tan làm về nhà', en: 'go home after work' },
          { hanzi: '确实', traditional: '確實', pinyin: 'què shí', tones: [4, 2], hsk: 'HSK4', vi: 'quả thực', en: 'indeed / really' },
          { hanzi: '有点', traditional: '有點', pinyin: 'yǒu diǎn', tones: [2, 3], hsk: 'HSK3', vi: 'hơi / có chút', en: 'a little bit' },
          { hanzi: '不习惯', traditional: '不習慣', pinyin: 'bù xí guàn', tones: [4, 2, 4], hsk: 'HSK3', vi: 'không quen', en: 'not used to' }
        ]
      },
      {
        id: 'city-3',
        index: 3,
        startTime: 10.8,
        endTime: 16.5,
        speaker: 'A',
        speakerName: 'Lâm Lâm (林琳 - Host)',
        hanzi: '但只要学会安排自己的周末，做饭、运动、买一颗甜榴莲，生活就很充实。',
        traditional: '但只要學會安排自己的週末，做飯、運動、買一顆甜榴蓮，生活就很充實。',
        pinyin: 'Dàn zhǐyào xuéhuì ānpái zìjǐ de zhōumò, zuòfàn, yùndòng, mǎi yì kē tián liúlián, shēnghuó jiù hěn chōngshí.',
        vi: 'Nhưng chỉ cần học cách sắp xếp cuối tuần của bản thân, nấu ăn, tập thể thao, mua một trái sầu riêng ngọt, cuộc sống sẽ rất trọn vẹn.',
        en: 'But as long as you learn to plan your weekend—cooking, exercising, buying a sweet durian—life becomes very fulfilling.',
        clozeTarget: '充实',
        referencePitch: generateReferencePitchFromTones([4, 3, 4, 2, 4, 1, 2, 4, 3, 5, 1, 4, 4, 4, 4, 4, 3, 4, 1, 2, 2, 2, 1, 2, 4, 3, 1, 2], 4),
        tokens: [
          { hanzi: '但只要', traditional: '但只要', pinyin: 'dàn zhǐ yào', tones: [4, 3, 4], hsk: 'HSK3', vi: 'nhưng chỉ cần', en: 'but as long as' },
          { hanzi: '学会', traditional: '學會', pinyin: 'xué huì', tones: [2, 4], hsk: 'HSK2', vi: 'học được', en: 'learn to' },
          { hanzi: '安排', traditional: '安排', pinyin: 'ān pái', tones: [1, 2], hsk: 'HSK4', vi: 'sắp xếp', en: 'arrange / plan' },
          { hanzi: '自己的周末', traditional: '自己的週末', pinyin: 'zì jǐ de zhōu mò', tones: [4, 3, 5, 1, 4], hsk: 'HSK3', vi: 'cuối tuần của mình', en: 'one’s own weekend' },
          { hanzi: '买一颗甜榴莲', traditional: '買一顆甜榴蓮', pinyin: 'mǎi yì kē tián liú lián', tones: [3, 4, 1, 2, 2, 2], hsk: 'HSK3', vi: 'mua một trái sầu riêng ngọt', en: 'buy a sweet durian' },
          { hanzi: '生活', traditional: '生活', pinyin: 'shēng huó', tones: [1, 2], hsk: 'HSK3', vi: 'cuộc sống', en: 'life' },
          { hanzi: '就很充实', traditional: '就很充實', pinyin: 'jiù hěn chōng shí', tones: [4, 3, 1, 2], hsk: 'HSK5', vi: 'sẽ rất phong phú/trọn vẹn', en: 'becomes very fulfilling' }
        ]
      }
    ],
    vocabulary: [
      {
        id: 'vc-1',
        hanzi: '孤单',
        traditional: '孤單',
        pinyin: 'gū dān',
        tones: [1, 1],
        hsk: 'HSK4',
        pos: 'Tính từ (形容词)',
        vi: 'Cô đơn, lẻ loi',
        en: 'Lonely,孤单',
        usageNoteVi: 'Cả 2 chữ đều là thanh 1 (cao và ngang). Thường đi với 觉得孤单 (cảm thấy cô đơn).',
        usageNoteEn: 'Both syllables are Tone 1 (high flat). Commonly used with 觉得 (feel).',
        exampleZh: '虽然一个人住，但我一点也不觉得孤单。',
        examplePinyin: 'Suīrán yí gè rén zhù, dàn wǒ yìdiǎn yě bù juéde gūdān.',
        exampleVi: 'Tuy sống một mình nhưng tôi không thấy cô đơn chút nào.',
        exampleEn: 'Although I live alone, I do not feel lonely at all.'
      },
      {
        id: 'vc-2',
        hanzi: '习惯',
        traditional: '習慣',
        pinyin: 'xí guàn',
        tones: [2, 4],
        hsk: 'HSK3',
        pos: 'Động từ / Danh từ',
        vi: 'Quen với / Thói quen',
        en: 'To get used to / Habit',
        usageNoteVi: 'Dùng làm động từ: 习惯 + môi trường/lối sống; làm danh từ: 好习惯 (thói quen tốt).',
        usageNoteEn: 'As a verb: get used to; as a noun: habit.',
        exampleZh: '我已经习惯每天早上练习中文跟读了。',
        examplePinyin: 'Wǒ yǐjīng xíguàn měitiān zǎoshang liànxí Zhōngwén gēndú le.',
        exampleVi: 'Tôi đã quen với việc luyện Shadowing tiếng Trung mỗi sáng rồi.',
        exampleEn: 'I am already used to practicing Chinese shadowing every morning.'
      },
      {
        id: 'vc-3',
        hanzi: '安排',
        traditional: '安排',
        pinyin: 'ān pái',
        tones: [1, 2],
        hsk: 'HSK4',
        pos: 'Động từ / Danh từ',
        vi: 'Sắp xếp, bố trí, kế hoạch',
        en: 'To arrange, to plan',
        usageNoteVi: 'Dùng cho thời gian, công việc hoặc lịch trình (安排时间, 安排工作).',
        usageNoteEn: 'Used for scheduling time, tasks, or itineraries.',
        exampleZh: '这个周末你有什么安排？',
        examplePinyin: 'Zhège zhōumò nǐ yǒu shénme ānpái?',
        exampleVi: 'Cuối tuần này bạn có kế hoạch gì không?',
        exampleEn: 'What plans do you have for this weekend?'
      }
    ],
    quiz: [
      {
        id: 'qc-1',
        questionIndex: 1,
        timestampSec: 1,
        promptZh: '大家常常问主持人什么问题？',
        promptPinyin: 'Dàjiā chángcháng wèn zhǔchírén shénme wèntí?',
        questionVi: 'Mọi người thường hỏi host câu hỏi gì?',
        questionEn: 'What question do people often ask the host?',
        options: [
          { label: 'A', zh: '一个人在大城市生活会不会孤单', pinyin: 'Yí gè rén zài dà chéngshì shēnghuó huì bú huì gūdān', vi: 'Sống một mình ở thành phố lớn có cô đơn không', en: 'Whether living alone in a big city feels lonely' },
          { label: 'B', zh: '上海的房租贵不贵', pinyin: 'Shànghǎi de fángzū guì bú guì', vi: 'Tiền thuê nhà ở Thượng Hải có đắt không', en: 'Whether rent in Shanghai is expensive' },
          { label: 'C', zh: '怎么找工作', pinyin: 'Zěnme zhǎo gōngzuò', vi: 'Làm sao để tìm việc', en: 'How to find a job' },
          { label: 'D', zh: '周末去哪儿旅游', pinyin: 'Zhōumò qù nǎr lǚyóu', vi: 'Cuối tuần đi du lịch ở đâu', en: 'Where to travel on weekends' }
        ],
        correctIndex: 0,
        explanationVi: 'Câu 1: “很多人问我，一个人在大城市生活会不会觉得孤单？”',
        explanationEn: 'Line 1 states this exact question.'
      }
    ],
    mindmap: {
      id: 'city-root',
      labelZh: '大城市独居生活',
      labelPinyin: 'Dà chéngshì dújū shēnghuó',
      labelVi: 'Sống Một Mình Ở Thành Phố Lớn',
      color: '#7D9B3A',
      children: [
        {
          id: 'c-1',
          labelZh: '初期挑战 (Thử thách đầu)',
          labelPinyin: 'Chūqī tiǎozhàn',
          labelVi: 'Cảm giác mới chuyển đến',
          color: '#F59E0B',
          children: [
            { id: 'c-1a', labelZh: '下班回家不习惯', labelPinyin: 'Xiàbān huíjiā bù xíguàn', labelVi: 'Tan làm về nhà chưa quen', color: '#D97706' },
            { id: 'c-1b', labelZh: '偶尔觉得孤单', labelPinyin: 'Ǒu’ěr juéde gūdān', labelVi: 'Đôi lúc thấy cô đơn', color: '#D97706' }
          ]
        },
        {
          id: 'c-2',
          labelZh: '充实周末 (Cuối tuần trọn vẹn)',
          labelPinyin: 'Chōngshí zhōumò',
          labelVi: 'Chủ động sắp xếp cuộc sống',
          color: '#10B981',
          children: [
            { id: 'c-2a', labelZh: '自己做饭与运动', labelPinyin: 'Zìjǐ zuòfàn yǔ yùndòng', labelVi: 'Tự nấu ăn & tập thể thao', color: '#059669' },
            { id: 'c-2b', labelZh: '买一颗甜榴莲犒劳自己', labelPinyin: 'Mǎi yì kē tián liúlián', labelVi: 'Mua sầu riêng ngọt tự thưởng', color: '#059669' }
          ]
        }
      ]
    },
    studyGuide: {
      summaryVi: 'Tập podcast thảo luận về trải nghiệm sống tự lập ở các siêu đô thị như Thượng Hải. Người học sẽ nắm được các cụm từ bày tỏ cảm xúc tự nhiên (说实话, 确实, 有点不习惯) và cấu trúc điều kiện (只要…就…).',
      summaryEn: 'A conversational podcast exploring independent living in megacities like Shanghai, covering natural discourse markers (说实话, 确实) and conditional structures (只要…就…).',
      segments: [
        { timeRange: '00:00 - 00:05', titleZh: '独居的话题', titleVi: 'Câu hỏi về sự cô đơn', keyTakeawayVi: 'Cấu trúc câu hỏi chính phản 会不会.' },
        { timeRange: '00:05 - 00:11', titleZh: '刚搬来上海的感受', titleVi: 'Cảm giác khi mới tới Thượng Hải', keyTakeawayVi: 'Cách dùng 说实话 và 确实 để mở đầu lời tâm sự.' },
        { timeRange: '00:11 - 00:17', titleZh: '把生活过得充实', titleVi: 'Làm chủ nhịp sống cá nhân', keyTakeawayVi: 'Cấu trúc 只要…就… (Chỉ cần... thì...).' }
      ],
      sentencePatterns: [
        {
          patternZh: '只要 + Điều kiện, 就 + Kết quả',
          pinyin: 'zhǐyào ... jiù ...',
          level: 'HSK3',
          explanationVi: 'Chỉ cần đạt điều kiện ở vế trước thì sẽ dẫn tới kết quả ở vế sau.',
          explanationEn: 'As long as [condition], then [result].',
          exampleZh: '只要学会安排自己的周末，生活就很充实。',
          exampleVi: 'Chỉ cần học được cách sắp xếp cuối tuần, cuộc sống sẽ rất trọn vẹn.'
        }
      ],
      usefulPhrases: [
        { phraseZh: '说实话', pinyin: 'shuō shíhuà', meaningVi: 'nói thật lòng / thú thật là', meaningEn: 'to be honest', register: 'Khẩu ngữ tự nhiên' },
        { phraseZh: '有点不习惯', pinyin: 'yǒudiǎn bù xíguàn', meaningVi: 'hơi chưa quen', meaningEn: 'a bit unfamiliar/not used to', register: 'Thông dụng' }
      ],
      practiceIdeasVi: [
        'Bật chế độ Roleplay Duet: Đóng vai Host Lâm Lâm và Guest A Minh để luyện phản xạ hội thoại.',
        'Luyện viết đoạn văn 3 câu kể về cuộc sống tại thành phố của bạn với từ 习惯 và 安排.'
      ],
      practiceIdeasEn: [
        'Use Roleplay Duet mode to alternate between Host Linlin and Guest Aming.',
        'Write 3 sentences about your city routine using 习惯 and 安排.'
      ]
    }
  },
  {
    id: 'durian-market-hsk2',
    titleZh: 'HSK 2–3｜去水果市场买猫山王榴莲｜砍价与挑选技巧',
    titleTraditional: 'HSK 2–3｜去水果市場買貓山王榴蓮｜砍價與挑選技巧',
    titlePinyin: 'Qù shuǐguǒ shìchǎng mǎi Māoshānwáng liúlián | Kǎnjià yǔ tiāoxuǎn jìqiǎo',
    titleVi: 'HSK 2–3 | Đi Chợ Trái Cây Mua Sầu Riêng Musang King | Hội Thoại Mặc Cả',
    titleEn: 'HSK 2–3 | Buying Musang King Durian at the Fruit Market | Bargaining Dialogue',
    descriptionVi: 'Bài học đặc biệt mang dấu ấn Liulián 榴莲: Học cách chọn sầu riêng ngon, hỏi giá, mặc cả và khen hương vị bằng tiếng Trung thực tế.',
    descriptionEn: 'Signature Liulián lesson: How to pick ripe durians, ask prices, bargain, and describe flavors in Mandarin.',
    youtubeId: 'hBPECevVz-k',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    thumbnailUrl: 'https://i.ytimg.com/vi/hBPECevVz-k/hqdefault.jpg',
    durationSeconds: 1203,
    durationLabel: '20:03',
    hskLevel: 'HSK2',
    hskBadge: 'HSK 2-3',
    category: 'Culture',
    tabSection: 'library',
    learnersCount: '31.2K',
    commentsCount: 95,
    uploader: 'Liulián Official',
    createdAgo: '4h ago',
    tags: ['Beginner', 'Culture', 'Food', 'HSK2', 'HSK3'],
    subtitles: [
      {
        id: 'du-1',
        index: 1,
        startTime: 0,
        endTime: 4.5,
        speaker: 'A',
        speakerName: 'Khách mua (顾客)',
        hanzi: '老板，这个猫山王榴莲怎么卖？甜不甜？',
        traditional: '老闆，這個貓山王榴蓮怎麼賣？甜不甜？',
        pinyin: 'Lǎobǎn, zhège Māoshānwáng liúlián zěnme mài? Tián bù tián?',
        vi: 'Ông chủ ơi, sầu riêng Musang King này bán thế nào? Có ngọt không?',
        en: 'Boss, how is this Musang King durian sold? Is it sweet?',
        clozeTarget: '怎么卖',
        referencePitch: generateReferencePitchFromTones([2, 3, 4, 5, 1, 1, 2, 2, 2, 3, 5, 4, 2, 4, 2], 5),
        tokens: [
          { hanzi: '老板', traditional: '老闆', pinyin: 'lǎo bǎn', tones: [2, 3], hsk: 'HSK3', vi: 'ông chủ', en: 'boss / shopkeeper' },
          { hanzi: '这个', traditional: '這個', pinyin: 'zhè ge', tones: [4, 5], hsk: 'HSK1', vi: 'cái này', en: 'this' },
          { hanzi: '猫山王榴莲', traditional: '貓山王榴蓮', pinyin: 'Māo shān wáng liú lián', tones: [1, 1, 2, 2, 2], hsk: 'HSK3', vi: 'sầu riêng Musang King', en: 'Musang King durian' },
          { hanzi: '怎么卖', traditional: '怎麼賣', pinyin: 'zěn me mài', tones: [3, 5, 4], hsk: 'HSK2', vi: 'bán thế nào?', en: 'how much / how is it sold?' },
          { hanzi: '甜不甜', traditional: '甜不甜', pinyin: 'tián bù tián', tones: [2, 4, 2], hsk: 'HSK2', vi: 'có ngọt không?', en: 'is it sweet?' }
        ]
      },
      {
        id: 'du-2',
        index: 2,
        startTime: 4.5,
        endTime: 9.5,
        speaker: 'B',
        speakerName: 'Ông chủ sạp (水果店老板)',
        hanzi: '放心吧！果肉金黄，又香又糯，包你满意！',
        traditional: '放心吧！果肉金黃，又香又糯，包你滿意！',
        pinyin: 'Fàngxīn ba! Guǒròu jīnhuáng, yòu xiāng yòu nuò, bāo nǐ mǎnyì!',
        vi: 'Yên tâm đi! Cơm sầu vàng óng, vừa thơm vừa dẻo, đảm bảo bạn hài lòng!',
        en: 'Rest assured! Golden flesh, fragrant and creamy—satisfaction guaranteed!',
        clozeTarget: '满意',
        referencePitch: generateReferencePitchFromTones([4, 1, 5, 3, 4, 1, 2, 4, 1, 4, 4, 1, 3, 3, 4], 5),
        tokens: [
          { hanzi: '放心吧', traditional: '放心吧', pinyin: 'fàng xīn ba', tones: [4, 1, 5], hsk: 'HSK3', vi: 'yên tâm đi', en: 'rest assured' },
          { hanzi: '果肉', traditional: '果肉', pinyin: 'guǒ ròu', tones: [3, 4], hsk: 'HSK3', vi: 'cơm/thịt quả', en: 'fruit flesh' },
          { hanzi: '金黄', traditional: '金黃', pinyin: 'jīn huáng', tones: [1, 2], hsk: 'HSK4', vi: 'vàng óng', en: 'golden yellow' },
          { hanzi: '又香又糯', traditional: '又香又糯', pinyin: 'yòu xiāng yòu nuò', tones: [4, 1, 4, 4], hsk: 'HSK3', vi: 'vừa thơm vừa dẻo', en: 'fragrant and creamy' },
          { hanzi: '包你满意', traditional: '包你滿意', pinyin: 'bāo nǐ mǎn yì', tones: [1, 3, 3, 4], hsk: 'HSK3', vi: 'bao bạn hài lòng', en: 'guarantee your satisfaction' }
        ]
      }
    ],
    vocabulary: [
      {
        id: 'vd-1',
        hanzi: '榴莲',
        traditional: '榴蓮',
        pinyin: 'liú lián',
        tones: [2, 2],
        hsk: 'HSK3',
        pos: 'Danh từ (名词)',
        vi: 'Quả sầu riêng',
        en: 'Durian',
        usageNoteVi: 'Lượng từ: 一颗榴莲 (một quả sầu riêng), 一瓣榴莲 (một múi sầu riêng).',
        usageNoteEn: 'Measure words: 颗 (kē) or 个 (gè) for whole fruit, 瓣 (bàn) for a pod/segment.',
        exampleZh: '我最喜欢吃金枕头和猫山王榴莲。',
        examplePinyin: 'Wǒ zuì xǐhuan chī Jīnzhěntou hé Māoshānwáng liúlián.',
        exampleVi: 'Tôi thích ăn sầu riêng Monthong và Musang King nhất.',
        exampleEn: 'I like eating Monthong and Musang King durian the most.'
      }
    ],
    quiz: [
      {
        id: 'qd-1',
        questionIndex: 1,
        timestampSec: 4,
        promptZh: '老板说这个榴莲的果肉怎么样？',
        promptPinyin: 'Lǎobǎn shuō zhège liúlián de guǒròu zěnmeyàng?',
        questionVi: 'Ông chủ nói phần cơm của trái sầu riêng này thế nào?',
        questionEn: 'How does the boss describe the durian flesh?',
        options: [
          { label: 'A', zh: '果肉金黄，又香又糯', pinyin: 'Guǒròu jīnhuáng, yòu xiāng yòu nuò', vi: 'Cơm vàng óng, vừa thơm vừa dẻo', en: 'Golden flesh, fragrant and creamy' },
          { label: 'B', zh: '还没熟', pinyin: 'Hái méi shú', vi: 'Vẫn chưa chín', en: 'Not ripe yet' },
          { label: 'C', zh: '又酸又硬', pinyin: 'Yòu suān yòu yìng', vi: 'Vừa chua vừa cứng', en: 'Sour and hard' },
          { label: 'D', zh: '已经卖完了', pinyin: 'Yǐjīng mài wán le', vi: 'Đã bán hết rồi', en: 'Already sold out' }
        ],
        correctIndex: 0,
        explanationVi: 'Câu 2: “果肉金黄，又香又糯，包你满意！”',
        explanationEn: 'Line 2 directly states this.'
      }
    ],
    mindmap: {
      id: 'du-root',
      labelZh: '买榴莲实用中文',
      labelPinyin: 'Mǎi liúlián shíyòng Zhōngwén',
      labelVi: 'Tiếng Trung Mua Sầu Riêng',
      color: '#7D9B3A',
      children: [
        {
          id: 'du-c1',
          labelZh: '询价 (Hỏi giá)',
          labelPinyin: 'Xúnjià',
          labelVi: '怎么卖？甜不甜？',
          color: '#F59E0B'
        },
        {
          id: 'du-c2',
          labelZh: '口感 (Hương vị)',
          labelPinyin: 'Kǒugǎn',
          labelVi: '果肉金黄，又香又糯',
          color: '#10B981'
        }
      ]
    },
    studyGuide: {
      summaryVi: 'Hội thoại thực chiến khi đi chợ đêm hoặc siêu thị Trung Quốc mua sầu riêng. Học mẫu câu hỏi giá 怎么卖 và cách khen hương vị món ăn.',
      summaryEn: 'Practical market dialogue for buying durian in China, asking prices with 怎么卖, and describing food textures.',
      segments: [
        { timeRange: '00:00 - 00:05', titleZh: '询问价格与味道', titleVi: 'Hỏi giá bán & độ ngọt', keyTakeawayVi: 'Cấu trúc 怎么卖 và Adj + 不 + Adj.' },
        { timeRange: '00:05 - 00:10', titleZh: '老板推荐果肉', titleVi: 'Ông chủ giới thiệu múi sầu', keyTakeawayVi: 'Từ vựng 放心, 果肉, 金黄, 又香又糯.' }
      ],
      sentencePatterns: [
        {
          patternZh: 'Danh từ + 怎么卖？',
          pinyin: '... zěnme mài?',
          level: 'HSK2',
          explanationVi: 'Cách tự nhiên nhất của người bản xứ để hỏi "Cái này bán giá bao nhiêu / tính theo cân hay theo quả?".',
          explanationEn: 'Natural native phrasing to ask how an item is priced.',
          exampleZh: '老板，这个猫山王榴莲怎么卖？',
          exampleVi: 'Ông chủ, sầu riêng Musang King này bán thế nào?'
        }
      ],
      usefulPhrases: [
        { phraseZh: '怎么卖？', pinyin: 'zěnme mài?', meaningVi: 'bán thế nào / giá sao?', meaningEn: 'how is it sold / how much?', register: 'Khẩu ngữ mua sắm' },
        { phraseZh: '包你满意', pinyin: 'bāo nǐ mǎnyì', meaningVi: 'đảm bảo bạn hài lòng', meaningEn: 'satisfaction guaranteed', register: 'Giao tiếp buôn bán' }
      ],
      practiceIdeasVi: [
        'Luyện đọc câu của Ông chủ với ngữ điệu hào hứng, chú ý biến điệu thanh 3 ở cụm 包你满意 (bāo nǐ -> báo nǐ mǎnyì).'
      ],
      practiceIdeasEn: [
        'Shadow the shopkeeper line with enthusiastic intonation and watch the 3-3 tone sandhi on 包你满意.'
      ]
    }
  },
  {
    id: 'ai-tech-keynote-hsk5',
    titleZh: 'HSK 5–6｜人工智能如何改变未来的语言学习？',
    titleTraditional: 'HSK 5–6｜人工智能如何改變未來的語言學習？',
    titlePinyin: 'Réngōng zhìnéng rúhé gǎibiàn wèilái de yǔyán xuéxí?',
    titleVi: 'HSK 5–6 | Trí Tuệ Nhân Tạo Thay Đổi Việc Học Ngôn Ngữ Tương Lai Thế Nào?',
    titleEn: 'HSK 5–6 | How Artificial Intelligence Transforms Future Language Learning',
    descriptionVi: 'Bài diễn thuyết công nghệ cấp độ HSK 5-6 giúp nâng cao từ vựng học thuật,AI, nhận diện giọng nói và phương pháp Shadowing cá nhân hóa.',
    descriptionEn: 'Advanced HSK 5-6 tech keynote on AI speech recognition and personalized language shadowing.',
    youtubeId: '-zp8Hi-xONI',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    thumbnailUrl: 'https://i.ytimg.com/vi/-zp8Hi-xONI/hqdefault.jpg',
    durationSeconds: 1383,
    durationLabel: '23:03',
    hskLevel: 'HSK5',
    hskBadge: 'HSK 5-6',
    category: 'AI',
    tabSection: 'explore',
    learnersCount: '14.9K',
    commentsCount: 37,
    uploader: 'Tech Mandarin Lab',
    createdAgo: '3d ago',
    tags: ['AI', 'Technology', 'Education', 'HSK5', 'HSK6'],
    subtitles: [
      {
        id: 'ai-1',
        index: 1,
        startTime: 0,
        endTime: 6.0,
        speaker: 'A',
        speakerName: 'Diễn giả (演讲者)',
        hanzi: '随着人工智能的发展，语音识别可以精准纠正每一个声调。',
        traditional: '隨着人工智能的發展，語音識別可以精準糾正每一個聲調。',
        pinyin: 'Suízhe réngōng zhìnéng de fāzhǎn, yǔyīn shíbié kěyǐ jīngzhǔn jiūzhèng měi yí gè shēngdiào.',
        vi: 'Cùng với sự phát triển của trí tuệ nhân tạo, nhận diện giọng nói có thể sửa chính xác từng thanh điệu một.',
        en: 'With the development of AI, speech recognition can accurately correct every single tone.',
        clozeTarget: '纠正',
        referencePitch: generateReferencePitchFromTones([2, 5, 2, 1, 4, 2, 5, 1, 3, 3, 1, 2, 2, 2, 3, 1, 3, 1, 4, 3, 2, 4, 1, 4], 4),
        tokens: [
          { hanzi: '随着', traditional: '隨着', pinyin: 'suí zhe', tones: [2, 5], hsk: 'HSK4', vi: 'cùng với', en: 'along with' },
          { hanzi: '人工智能', traditional: '人工智能', pinyin: 'rén gōng zhì néng', tones: [2, 1, 4, 2], hsk: 'HSK5', vi: 'trí tuệ nhân tạo (AI)', en: 'artificial intelligence' },
          { hanzi: '的发展', traditional: '的發展', pinyin: 'de fā zhǎn', tones: [5, 1, 3], hsk: 'HSK4', vi: 'sự phát triển', en: 'development' },
          { hanzi: '语音识别', traditional: '語音識別', pinyin: 'yǔ yīn shí bié', tones: [3, 1, 2, 2], hsk: 'HSK5', vi: 'nhận diện giọng nói', en: 'speech recognition' },
          { hanzi: '精准', traditional: '精準', pinyin: 'jīng zhǔn', tones: [1, 3], hsk: 'HSK5', vi: 'chuẩn xác', en: 'precise / accurate' },
          { hanzi: '纠正', traditional: '糾正', pinyin: 'jiū zhèng', tones: [1, 4], hsk: 'HSK5', vi: 'uốn nắn / sửa lỗi', en: 'to correct' },
          { hanzi: '声调', traditional: '聲調', pinyin: 'shēng diào', tones: [1, 4], hsk: 'HSK4', vi: 'thanh điệu', en: 'tone' }
        ]
      }
    ],
    vocabulary: [
      {
        id: 'va-1',
        hanzi: '纠正',
        traditional: '糾正',
        pinyin: 'jiū zhèng',
        tones: [1, 4],
        hsk: 'HSK5',
        pos: 'Động từ (动词)',
        vi: 'Sửa chữa, uốn nắn (lỗi phát âm, sai sót)',
        en: 'To correct, to rectify',
        usageNoteVi: 'Thường đi với 纠正发音 (sửa phát âm), 纠正错误 (sửa lỗi).',
        usageNoteEn: 'Frequently collocated with 发音 (pronunciation) or 错误 (mistake).',
        exampleZh: '老师耐心地帮我纠正了第三声的发音。',
        examplePinyin: 'Lǎoshī nàixīn de bāng wǒ jiūzhèng le dì-sān shēng de fāyīn.',
        exampleVi: 'Cô giáo kiên nhẫn giúp tôi sửa phát âm thanh 3.',
        exampleEn: 'The teacher patiently helped me correct my third-tone pronunciation.'
      }
    ],
    quiz: [
      {
        id: 'qa-1',
        questionIndex: 1,
        timestampSec: 2,
        promptZh: '语音识别技术可以帮助学习者做什么？',
        promptPinyin: 'Yǔyīn shíbié jìshù kěyǐ bāngzhù xuéxízhě zuò shénme?',
        questionVi: 'Công nghệ nhận diện giọng nói có thể giúp người học làm gì?',
        questionEn: 'What can speech recognition technology help learners do?',
        options: [
          { label: 'A', zh: '精准纠正每一个声调', pinyin: 'Jīngzhǔn jiūzhèng měi yí gè shēngdiào', vi: 'Sửa chuẩn xác từng thanh điệu', en: 'Accurately correct every tone' },
          { label: 'B', zh: '不用开口说话', pinyin: 'Búyòng kāikǒu shuōhuà', vi: 'Không cần mở miệng nói', en: 'Avoid speaking altogether' },
          { label: 'C', zh: '跳过词汇学习', pinyin: 'Tiàoguò cíhuì xuéxí', vi: 'Bỏ qua việc học từ vựng', en: 'Skip vocabulary learning' },
          { label: 'D', zh: '替代所有书籍', pinyin: 'Tìdài suǒyǒu shūjí', vi: 'Thay thế mọi cuốn sách', en: 'Replace all books' }
        ],
        correctIndex: 0,
        explanationVi: 'Câu 1: “语音识别可以精准纠正每一个声调。”',
        explanationEn: 'Stated in line 1.'
      }
    ],
    mindmap: {
      id: 'ai-root',
      labelZh: 'AI与语言学习',
      labelPinyin: 'AI yǔ yǔyán xuéxí',
      labelVi: 'AI & Học Ngôn Ngữ',
      color: '#7D9B3A',
      children: [
        {
          id: 'ai-c1',
          labelZh: '语音识别 (Nhận diện giọng)',
          labelPinyin: 'Yǔyīn shíbié',
          labelVi: '精准纠正声调',
          color: '#6366F1'
        }
      ]
    },
    studyGuide: {
      summaryVi: 'Bài học giới thiệu thuật ngữ công nghệ AI bằng tiếng Trung ở trình độ HSK 5-6.',
      summaryEn: 'Introduces HSK 5-6 Mandarin terminology for AI and speech technology.',
      segments: [
        { timeRange: '00:00 - 00:06', titleZh: 'AI语音纠正', titleVi: 'AI sửa lỗi thanh điệu', keyTakeawayVi: 'Cấu trúc 随着…的发展.' }
      ],
      sentencePatterns: [
        {
          patternZh: '随着 + Danh từ + 的发展，…',
          pinyin: 'Suízhe ... de fāzhǎn, ...',
          level: 'HSK4',
          explanationVi: 'Cùng với sự phát triển của..., dẫn đến sự thay đổi...',
          explanationEn: 'With the development of..., ...',
          exampleZh: '随着人工智能的发展，语音识别越来越精准。',
          exampleVi: 'Cùng với sự phát triển của AI, nhận diện giọng nói ngày càng chuẩn xác.'
        }
      ],
      usefulPhrases: [
        { phraseZh: '人工智能', pinyin: 'réngōng zhìnéng', meaningVi: 'trí tuệ nhân tạo', meaningEn: 'artificial intelligence', register: 'Học thuật / Công nghệ' }
      ],
      practiceIdeasVi: ['Thực hành Shadowing câu dài không vấp ở tốc độ 1.0x.'],
      practiceIdeasEn: ['Practice shadowing the full complex sentence smoothly at 1.0x speed.']
    }
  },
  {
    id: 'short-coffee-order-hsk1',
    titleZh: '60秒学会在咖啡店点冰美式与燕麦拿铁',
    titleTraditional: '60秒學會在咖啡店點冰美式與燕麥拿鐵',
    titlePinyin: 'Liùshí miǎo xuéhuì zài kāfēidiàn diǎn bīng Měishì yǔ yànmài nátiě',
    titleVi: '60 Giây Học Cách Gọi Americano Đá & Latte Yến Mạch Tại Quán Cà Phê',
    titleEn: 'Order Iced Americano & Oat Latte in Mandarin in 60 Seconds',
    descriptionVi: 'Short clip thực hành gọi đồ uống, chọn mức đường/đá tại quán cà phê Trung Quốc.',
    descriptionEn: 'Quick short-form video on ordering coffee, ice levels, and sweetness in China.',
    youtubeId: 'a7KaFnBGpz8',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    thumbnailUrl: 'https://i.ytimg.com/vi/a7KaFnBGpz8/hqdefault.jpg',
    durationSeconds: 1364,
    durationLabel: '22:44',
    hskLevel: 'HSK1',
    hskBadge: 'HSK 1-2',
    category: 'Beginner',
    tabSection: 'shorts',
    learnersCount: '42.1K',
    commentsCount: 81,
    uploader: '@shanghai_coffee_daily',
    createdAgo: '6h ago',
    tags: ['Beginner', 'Culture', 'Shorts', 'HSK1'],
    subtitles: [
      {
        id: 'cf-1',
        index: 1,
        startTime: 0,
        endTime: 4.5,
        speaker: 'A',
        speakerName: 'Khách hàng (顾客)',
        hanzi: '你好，我要一杯大杯冰美式，少冰不加糖。',
        traditional: '你好，我要一杯大杯冰美式，少冰不加糖。',
        pinyin: 'Nǐhǎo, wǒ yào yì bēi dàbēi bīng Měishì, shǎo bīng bù jiā táng.',
        vi: 'Xin chào, cho tôi một ly Americano đá size lớn, ít đá không thêm đường.',
        en: 'Hello, I would like a large iced Americano, less ice and no sugar.',
        clozeTarget: '少冰',
        referencePitch: generateReferencePitchFromTones([2, 3, 3, 4, 4, 1, 4, 1, 1, 3, 4, 3, 1, 4, 1, 2], 5),
        tokens: [
          { hanzi: '你好', traditional: '你好', pinyin: 'nǐ hǎo', tones: [3, 3], hsk: 'HSK1', vi: 'xin chào', en: 'hello' },
          { hanzi: '我要一杯', traditional: '我要一杯', pinyin: 'wǒ yào yì bēi', tones: [3, 4, 4, 1], hsk: 'HSK1', vi: 'tôi lấy một ly', en: 'I want a cup of' },
          { hanzi: '大杯', traditional: '大杯', pinyin: 'dà bēi', tones: [4, 1], hsk: 'HSK1', vi: 'ly lớn', en: 'large cup' },
          { hanzi: '冰美式', traditional: '冰美式', pinyin: 'bīng Měi shì', tones: [1, 3, 4], hsk: 'HSK2', vi: 'Americano đá', en: 'iced Americano' },
          { hanzi: '少冰', traditional: '少冰', pinyin: 'shǎo bīng', tones: [3, 1], hsk: 'HSK2', vi: 'ít đá', en: 'less ice' },
          { hanzi: '不加糖', traditional: '不加糖', pinyin: 'bù jiā táng', tones: [4, 1, 2], hsk: 'HSK2', vi: 'không thêm đường', en: 'no added sugar' }
        ]
      }
    ],
    vocabulary: [
      {
        id: 'vcf-1',
        hanzi: '少冰',
        traditional: '少冰',
        pinyin: 'shǎo bīng',
        tones: [3, 1],
        hsk: 'HSK2',
        pos: 'Cụm từ (短语)',
        vi: 'Ít đá (khi gọi trà sữa, cà phê)',
        en: 'Less ice',
        usageNoteVi: 'Các mức đá phổ biến: 正常冰 (đá bình thường), 少冰 (ít đá), 去冰 (không đá).',
        usageNoteEn: 'Common ice levels: 正常冰 (regular ice), 少冰 (less ice), 去冰 (no ice).',
        exampleZh: '请给我一杯珍珠奶茶，少冰半糖。',
        examplePinyin: 'Qǐng gěi wǒ yì bēi zhēnzhū nǎichá, shǎo bīng bàn táng.',
        exampleVi: 'Cho tôi một ly trà sữa trân châu, ít đá nửa đường.',
        exampleEn: 'Please give me a bubble milk tea, less ice and half sugar.'
      }
    ],
    quiz: [
      {
        id: 'qcf-1',
        questionIndex: 1,
        timestampSec: 1,
        promptZh: '顾客点的冰美式有什么要求？',
        promptPinyin: 'Gùkè diǎn de bīng Měishì yǒu shénme yāoqiú?',
        questionVi: 'Ly Americano đá của khách có yêu cầu gì?',
        questionEn: 'What customization did the customer ask for?',
        options: [
          { label: 'A', zh: '少冰不加糖', pinyin: 'Shǎo bīng bù jiā táng', vi: 'Ít đá không thêm đường', en: 'Less ice, no sugar' },
          { label: 'B', zh: '多冰多糖', pinyin: 'Duō bīng duō táng', vi: 'Nhiều đá nhiều đường', en: 'Extra ice, extra sugar' },
          { label: 'C', zh: '热的加牛奶', pinyin: 'Rè de jiā niúnǎi', vi: 'Uống nóng thêm sữa', en: 'Hot with milk' },
          { label: 'D', zh: '小杯正常冰', pinyin: 'Xiǎobēi zhèngcháng bīng', vi: 'Ly nhỏ đá bình thường', en: 'Small cup, regular ice' }
        ],
        correctIndex: 0,
        explanationVi: 'Câu 1: “我要一杯大杯冰美式，少冰不加糖。”',
        explanationEn: 'Stated at the end of line 1.'
      }
    ],
    mindmap: {
      id: 'cf-root',
      labelZh: '咖啡店点单',
      labelPinyin: 'Kāfēidiàn diǎndān',
      labelVi: 'Gọi Đồ Quán Cà Phê',
      color: '#7D9B3A',
      children: [
        { id: 'cf-c1', labelZh: '少冰 / 去冰', labelPinyin: 'Shǎo bīng / Qù bīng', labelVi: 'Ít đá / Không đá', color: '#F59E0B' },
        { id: 'cf-c2', labelZh: '不加糖 / 半糖', labelPinyin: 'Bù jiā táng / Bàn táng', labelVi: 'Không đường / Nửa đường', color: '#10B981' }
      ]
    },
    studyGuide: {
      summaryVi: 'Mẫu câu gọi cà phê và trà sữa cực ngắn gọn dùng ngay khi đi du lịch hoặc sống tại Trung Quốc.',
      summaryEn: 'Essential coffee and bubble tea ordering phrases in China.',
      segments: [
        { timeRange: '00:00 - 00:05', titleZh: '点单与甜度冰度', titleVi: 'Gọi món & chọn mức đá/đường', keyTakeawayVi: '我要一杯 + Tên đồ uống + 少冰不加糖.' }
      ],
      sentencePatterns: [
        {
          patternZh: '我要 + Số lượng + Lượng từ + Đồ uống, Mức đá + Mức đường',
          pinyin: 'Wǒ yào yì bēi ..., shǎo bīng bù jiā táng',
          level: 'HSK1',
          explanationVi: 'Công thức chuẩn để gọi đồ uống tại mọi quán ở Trung Quốc.',
          explanationEn: 'Standard formula for ordering drinks in China.',
          exampleZh: '我要一杯大杯冰美式，少冰不加糖。',
          exampleVi: 'Cho tôi một ly Americano đá size lớn, ít đá không đường.'
        }
      ],
      usefulPhrases: [
        { phraseZh: '少冰不加糖', pinyin: 'shǎo bīng bù jiā táng', meaningVi: 'ít đá không đường', meaningEn: 'less ice, no sugar', register: 'Đời sống hằng ngày' }
      ],
      practiceIdeasVi: ['Thực hành gọi 3 món đồ uống khác nhau bằng cách thay 冰美式 bằng 拿铁 (Latte) hoặc 珍珠奶茶 (Trà sữa trân châu).'],
      practiceIdeasEn: ['Practice ordering by replacing Iced Americano with Latte (拿铁) or Bubble Tea (珍珠奶茶).']
    }
  }
];

function hydrateRealSubtitles(videos: VideoLesson[]): VideoLesson[] {
  const map = realSubtitlesMap as Record<
    string,
    { startTime: number; endTime: number; hanzi: string; vi: string; en: string }[]
  >;
  return videos.map((v) => {
    const realLines = map[v.id];
    if (!realLines || realLines.length === 0) return v;
    const subtitles: SubtitleLine[] = realLines.map((ln, idx) => {
      const tokens = segmentChineseSentenceToTokens(ln.hanzi, v.hskLevel as HskLevel);
      const allTones = tokens.flatMap((t) => t.tones);
      return {
        id: `${v.id}-real-${idx + 1}`,
        index: idx + 1,
        startTime: ln.startTime,
        endTime: ln.endTime,
        speaker: idx % 2 === 0 ? 'A' : 'B',
        speakerName: idx % 2 === 0 ? `${v.uploader} (A)` : 'Khách mời (B)',
        hanzi: ln.hanzi,
        traditional: ln.hanzi,
        pinyin: pinyin(ln.hanzi),
        vi: ln.vi,
        en: ln.en,
        clozeTarget: tokens[Math.min(1, tokens.length - 1)]?.hanzi || tokens[0]?.hanzi || '中文',
        referencePitch: generateReferencePitchFromTones(allTones, 6),
        tokens
      };
    });
    return { ...v, subtitles };
  });
}

export const INITIAL_VIDEOS: VideoLesson[] = hydrateRealSubtitles(RAW_INITIAL_VIDEOS);

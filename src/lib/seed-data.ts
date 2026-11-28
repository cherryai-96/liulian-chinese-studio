import { HskLevel, QuizQuestion, StudyGuideSection, SubtitleLine, VideoLesson, VocabItem } from '@/types/lesson';
import { pinyin } from 'pinyin-pro';
import { generateReferencePitchFromTones } from './mandarin-Click-scorer';
import { segmentChineseSentenceToTokens } from './custom-video-builder';
import realSubtitlesMap from './real-subtitles.json';

export const HSK_LEVELS = ['ALL', 'HSK1', 'HSK2', 'HSK3', 'HSK4', 'HSK5', 'HSK6'] as const;

export const VIDEO_CATEGORIES = [
  'All',
  'Beginner',
  'Podcast',
  'Culture',
  'Education',
  'Motivation',
  'Technology',
  'AI',
  'News',
  'Business',
  'Work',
  'Film & anime',
  'Other'
] as const;

export const PLAYLISTS_DATA = [
  {
    id: 'playlist-everyday-chinese-stories',
    titleVi: 'Everyday Chinese Stories — Truyện Thành Ngữ HSK 1–3',
    titleEn: 'Everyday Chinese Stories — Idiom Stories HSK 1–3',
    descriptionVi:
      'Kênh @EverydayChineseStories: kể chuyện thành ngữ chậm rãi kèm phụ đề Hán tự, Pinyin và dịch nghĩa song ngữ.',
    descriptionEn:
      '@EverydayChineseStories: slow idiom stories with full Hanzi, Pinyin, and bilingual translations.',
    learners: '48.2K',
    videosCount: 2,
    tag: 'Culture',
    hskBadge: 'HSK 1-3',
    thumbnail: 'https://i.ytimg.com/vi/c65G6O6WR98/hqdefault.jpg'
  },
  {
    id: 'playlist-storytime-in-chinese',
    titleVi: 'Storytime in Chinese — Truyện Đời Thường Chậm Rãi',
    titleEn: 'Storytime in Chinese — Slow Everyday Stories',
    descriptionVi:
      'Kênh @StorytimeinChinese: luyện nghe tiếng Trung chậm chuẩn cho người mới (HSK 1–3) với tình huống thực tế.',
    descriptionEn:
      '@StorytimeinChinese: slow beginner Mandarin stories (HSK 1–3) about everyday situations.',
    learners: '39.6K',
    videosCount: 2,
    tag: 'Beginner',
    hskBadge: 'HSK 1-3',
    thumbnail: 'https://i.ytimg.com/vi/4rXavvpJoOY/hqdefault.jpg'
  },
  {
    id: 'playlist-mandarinlo-channel',
    titleVi: 'Mandarinlo — Hội Thoại & Văn Hóa Đời Sống',
    titleEn: 'Mandarinlo — Daily Life Stories & Cooking',
    descriptionVi:
      'Kênh @Mandarinlochannel: câu chuyện đời sống và ẩm thực Trung Hoa sinh động, có phụ đề + Pinyin từng câu.',
    descriptionEn:
      '@Mandarinlochannel: engaging daily-life Mandarin stories and cooking videos with synced Pinyin.',
    learners: '31.4K',
    videosCount: 2,
    tag: 'Education',
    hskBadge: 'HSK 2-3',
    thumbnail: 'https://i.ytimg.com/vi/gj07c8OiLJ0/hqdefault.jpg'
  },
  {
    id: 'playlist-chinese-daily-podcast',
    titleVi: 'Chinese Daily Podcast — Luyện Nghe Chuyên Sâu',
    titleEn: 'Chinese Daily Podcast — Deep Listening & Mindset',
    descriptionVi:
      'Kênh @ChineseDailyPodcast: podcast luyện nghe tiếng Trung tự nhiên về tư duy học tập và triết lý sống.',
    descriptionEn:
      '@ChineseDailyPodcast: natural Mandarin podcasts on mindset, learning persistence, and wisdom.',
    learners: '52.1K',
    videosCount: 2,
    tag: 'Podcast',
    hskBadge: 'HSK 4-5',
    thumbnail: 'https://i.ytimg.com/vi/JUM04yRkIS0/hqdefault.jpg'
  }
];

function makeVocab(
  id: string,
  hanzi: string,
  hsk: HskLevel,
  vi: string,
  en: string,
  exampleZh: string,
  exampleVi: string,
  pos = 'Từ vựng'
): VocabItem {
  const py = pinyin(hanzi, { toneType: 'symbol', type: 'string' });
  const tones = pinyin(hanzi, { toneType: 'num', type: 'array' }).map((s) => Number(s.slice(-1)) || 5);
  return {
    id,
    hanzi,
    traditional: hanzi,
    pinyin: py,
    tones,
    hsk,
    pos,
    vi,
    en,
    usageNoteVi: `Từ khóa trình độ ${hsk}: ${hanzi} (${py}).`,
    usageNoteEn: `${hsk} key vocabulary: ${hanzi} (${py}).`,
    exampleZh,
    examplePinyin: pinyin(exampleZh, { toneType: 'symbol', type: 'string' }),
    exampleVi,
    exampleEn: en
  };
}

function makeQuiz(
  id: string,
  promptZh: string,
  questionVi: string,
  questionEn: string,
  optA: [string, string, string],
  optB: [string, string, string],
  explanationVi: string,
  explanationEn: string
): QuizQuestion {
  return {
    id,
    questionIndex: 1,
    timestampSec: 15,
    promptZh,
    promptPinyin: pinyin(promptZh, { toneType: 'symbol', type: 'string' }),
    questionVi,
    questionEn,
    options: [
      { label: 'A', zh: optA[0], pinyin: pinyin(optA[0], { toneType: 'symbol', type: 'string' }), vi: optA[1], en: optA[2] },
      { label: 'B', zh: optB[0], pinyin: pinyin(optB[0], { toneType: 'symbol', type: 'string' }), vi: optB[1], en: optB[2] }
    ],
    correctIndex: 0,
    explanationVi,
    explanationEn
  };
}

function makeStudyGuide(
  summaryVi: string,
  summaryEn: string,
  timeRange: string,
  titleZh: string,
  titleVi: string,
  keyTakeawayVi: string,
  patternZh: string,
  level: HskLevel,
  explanationVi: string,
  explanationEn: string,
  exampleZh: string,
  exampleVi: string
): StudyGuideSection {
  return {
    summaryVi,
    summaryEn,
    segments: [{ timeRange, titleZh, titleVi, keyTakeawayVi }],
    sentencePatterns: [
      {
        patternZh,
        pinyin: pinyin(patternZh, { toneType: 'symbol', type: 'string' }),
        level,
        explanationVi,
        explanationEn,
        exampleZh,
        exampleVi
      }
    ],
    usefulPhrases: [
      {
        phraseZh: exampleZh,
        pinyin: pinyin(exampleZh, { toneType: 'symbol', type: 'string' }),
        meaningVi: exampleVi,
        meaningEn: explanationEn,
        register: 'Tự nhiên'
      }
    ],
    practiceIdeasVi: ['Nghe lại từng câu và bấm Shadowing theo phụ đề Pinyin.'],
    practiceIdeasEn: ['Replay each sentence and shadow with synced Pinyin.']
  };
}

const RAW_INITIAL_VIDEOS: VideoLesson[] = [
  {
    id: 'everyday-dongshi-xiaopin-hsk1',
    titleZh: 'HSK 1–2｜东施效颦｜成语故事学中文',
    titleTraditional: 'HSK 1–2｜東施效顰｜成語故事學中文',
    titlePinyin: 'Dōngshī xiàopín | Chéngyǔ gùshi xué Zhōngwén',
    titleVi: 'HSK 1–2 | Đông Thi Hiệu Tần (Bắt Chước Mù Quáng) | Everyday Chinese Stories',
    titleEn: 'HSK 1–2 | Dongshi Imitates Xishi | Learn Chinese Through Stories',
    descriptionVi:
      'Video từ kênh @EverydayChineseStories: câu chuyện thành ngữ 东施效颦 đọc chậm rõ, đầy đủ phụ đề Hán tự, Pinyin và dịch nghĩa.',
    descriptionEn:
      'From @EverydayChineseStories: classic idiom story Dongshi Imitates Xishi with slow Mandarin, Pinyin, and translations.',
    youtubeId: 'c65G6O6WR98',
    videoUrl: '',
    thumbnailUrl: 'https://i.ytimg.com/vi/c65G6O6WR98/hqdefault.jpg',
    durationSeconds: 220,
    durationLabel: '03:40',
    hskLevel: 'HSK1',
    hskBadge: 'HSK 1-2',
    category: 'Culture',
    tabSection: 'library',
    learnersCount: '26.4K',
    commentsCount: 48,
    uploader: 'Everyday Chinese Stories',
    createdAgo: '2d ago',
    tags: ['Beginner', 'Culture', 'Story', 'HSK1', 'HSK2'],
    subtitles: [],
    vocabulary: [
      makeVocab('ds-v1', '故事', 'HSK2', 'câu chuyện', 'story', '今天的故事很有意思。', 'Câu chuyện hôm nay rất thú vị.', 'Danh từ'),
      makeVocab('ds-v2', '漂亮', 'HSK1', 'xinh đẹp', 'pretty / beautiful', '西施非常漂亮。', 'Tây Thi vô cùng xinh đẹp.', 'Tính từ'),
      makeVocab('ds-v3', '模仿', 'HSK4', 'bắt chước', 'to imitate', '不要盲目模仿别人。', 'Đừng bắt chước người khác mù quáng.', 'Động từ')
    ],
    quiz: [
      makeQuiz(
        'ds-q1',
        '东施为什么要模仿西施？',
        'Vì sao Đông Thi lại bắt chước Tây Thi?',
        'Why did Dongshi imitate Xishi?',
        ['她觉得西施那样很漂亮', 'Cô ấy thấy Tây Thi làm vậy rất đẹp', 'She thought Xishi looked pretty doing that'],
        ['她想学跳舞', 'Cô ấy muốn học nhảy', 'She wanted to learn dancing'],
        'Đông Thi thấy Tây Thi nhăn mặt rất đẹp nên bắt chước theo.',
        'Dongshi thought Xishi looked beautiful even when frowning, so she copied her.'
      )
    ],
    mindmap: {
      id: 'ds-root',
      labelZh: '东施效颦',
      labelPinyin: 'Dōngshī xiàopín',
      labelVi: 'Đông Thi Hiệu Tần',
      color: '#7D9B3A',
      children: [
        { id: 'ds-n1', labelZh: '西施很美', labelPinyin: 'Xīshī hěn měi', labelVi: 'Tây Thi rất đẹp', color: '#F59E0B' },
        { id: 'ds-n2', labelZh: '盲目模仿', labelPinyin: 'Mángmù mófǎng', labelVi: 'Bắt chước mù quáng', color: '#10B981' }
      ]
    },
    studyGuide: makeStudyGuide(
      'Thành ngữ 东施效颦 khuyên chúng ta nên hiểu ưu điểm của bản thân thay vì bắt chước người khác một cách máy móc.',
      'The idiom Dongshi Imitates Xishi teaches us not to blindly copy others without understanding why.',
      '00:00 - 01:30',
      '美女西施',
      'Mỹ nữ Tây Thi',
      'Từ vựng miêu tả ngoại hình và cảm xúc cơ bản HSK 1-2.',
      '今天的故事是 + ...',
      'HSK2',
      'Câu chuyện hôm nay là...',
      "Today's story is...",
      '今天的故事是东施效颦。',
      'Câu chuyện hôm nay là Đông Thi Hiệu Tần.'
    )
  },
  {
    id: 'everyday-wenji-qiwu-hsk2',
    titleZh: 'HSK 2–3｜闻鸡起舞｜成语故事学中文',
    titleTraditional: 'HSK 2–3｜聞雞起舞｜成語故事學中文',
    titlePinyin: 'Wén jī qǐ wǔ | Chéngyǔ gùshi xué Zhōngwén',
    titleVi: 'HSK 2–3 | Văn Kê Khởi Vũ (Nghe Tiếng Gà Gáy Dậy Luyện Kiếm) | Everyday Chinese Stories',
    titleEn: 'HSK 2–3 | To Start Practicing at the First Crow of the Cock | Everyday Chinese Stories',
    descriptionVi:
      'Video từ kênh @EverydayChineseStories: câu chuyện thành ngữ về tinh thần kiên trì rèn luyện mỗi sáng sớm.',
    descriptionEn:
      'From @EverydayChineseStories: inspiring idiom story about diligence and early morning practice.',
    youtubeId: 'Sa_Sut7hUoQ',
    videoUrl: '',
    thumbnailUrl: 'https://i.ytimg.com/vi/Sa_Sut7hUoQ/hqdefault.jpg',
    durationSeconds: 308,
    durationLabel: '05:08',
    hskLevel: 'HSK2',
    hskBadge: 'HSK 2-3',
    category: 'Culture',
    tabSection: 'library',
    learnersCount: '21.8K',
    commentsCount: 36,
    uploader: 'Everyday Chinese Stories',
    createdAgo: '4d ago',
    tags: ['Beginner', 'Culture', 'Story', 'Motivation', 'HSK2', 'HSK3'],
    subtitles: [],
    vocabulary: [
      makeVocab('wj-v1', '努力', 'HSK2', 'nỗ lực, cố gắng', 'hardworking', '他每天都很努力练习。', 'Anh ấy mỗi ngày đều luyện tập rất chăm chỉ.', 'Tính từ'),
      makeVocab('wj-v2', '起床', 'HSK1', 'thức dậy', 'get up', '听到鸡叫他就起床了。', 'Nghe tiếng gà gáy là anh ấy dậy ngay.', 'Động từ'),
      makeVocab('wj-v3', '坚持', 'HSK3', 'kiên trì', 'persist', '我们要坚持学习中文。', 'Chúng ta phải kiên trì học tiếng Trung.', 'Động từ')
    ],
    quiz: [
      makeQuiz(
        'wj-q1',
        '“闻鸡起舞”比喻什么样的人？',
        'Thành ngữ "Văn kê khởi vũ" ví với người như thế nào?',
        'What kind of person does "闻鸡起舞" describe?',
        ['有志向、勤奋努力的人', 'Người có chí hướng và chăm chỉ rèn luyện', 'An ambitious and diligent person'],
        ['喜欢养鸡的人', 'Người thích nuôi gà', 'Someone who likes raising chickens'],
        'Thành ngữ ca ngợi người có ý chí, dậy sớm rèn luyện không ngừng nghỉ.',
        'It praises ambitious people who wake up early to work hard.'
      )
    ],
    mindmap: {
      id: 'wj-root',
      labelZh: '闻鸡起舞',
      labelPinyin: 'Wén jī qǐ wǔ',
      labelVi: 'Văn Kê Khởi Vũ',
      color: '#7D9B3A',
      children: [
        { id: 'wj-n1', labelZh: '早起练剑', labelPinyin: 'Zǎoqǐ liàn jiàn', labelVi: 'Dậy sớm luyện kiếm', color: '#F59E0B' },
        { id: 'wj-n2', labelZh: '坚持不懈', labelPinyin: 'Jiānchí búxiè', labelVi: 'Kiên trì không ngừng', color: '#10B981' }
      ]
    },
    studyGuide: makeStudyGuide(
      'Câu chuyện Tổ Địch nghe tiếng gà gáy liền thức dậy luyện kiếm, tượng trưng cho tinh thần tự giác và bền bỉ.',
      'Story of Zu Ti waking at the cockcrow to practice swordsmanship.',
      '00:00 - 02:00',
      '祖逖和刘琨',
      'Tổ Địch và Lưu Côn',
      'Cách kể chuyện quá khứ bằng 以前 và cấu trúc 一...就...',
      '一 + Động từ 1 + 就 + Động từ 2',
      'HSK2',
      'Hễ làm việc 1 thì lập tức làm việc 2.',
      'As soon as X happens, Y happens.',
      '他们一听到鸡叫就起床练剑。',
      'Họ hễ nghe tiếng gà gáy là dậy luyện kiếm ngay.'
    )
  },
  {
    id: 'storytime-package-lost-hsk2',
    titleZh: 'Slow Chinese Story (HSK 2-3) | 快递丢了 | The Package is Lost',
    titleTraditional: 'Slow Chinese Story (HSK 2-3) | 快遞丟了 | The Package is Lost',
    titlePinyin: 'Kuàidì diū le | Màn sù Zhōngwén gùshi',
    titleVi: 'HSK 2–3 | Bưu Kiện Bị Mất Rồi 📦 | Storytime in Chinese',
    titleEn: 'Slow Chinese Story for Beginners (HSK 2-3) | The Package is Lost 📦',
    descriptionVi:
      'Video từ kênh @StorytimeinChinese: câu chuyện đời thường về việc mất hàng giao nhanh, tốc độ nói chậm dễ nghe kèm Pinyin.',
    descriptionEn:
      'From @StorytimeinChinese: slow beginner Mandarin story about a lost delivery package.',
    youtubeId: '4rXavvpJoOY',
    videoUrl: '',
    thumbnailUrl: 'https://i.ytimg.com/vi/4rXavvpJoOY/hqdefault.jpg',
    durationSeconds: 261,
    durationLabel: '04:21',
    hskLevel: 'HSK2',
    hskBadge: 'HSK 2-3',
    category: 'Beginner',
    tabSection: 'library',
    learnersCount: '19.5K',
    commentsCount: 31,
    uploader: 'Storytime in Chinese',
    createdAgo: '3d ago',
    tags: ['Beginner', 'Story', 'HSK2', 'HSK3'],
    subtitles: [],
    vocabulary: [
      makeVocab('st1-v1', '快递', 'HSK3', 'chuyển phát nhanh / bưu kiện', 'express delivery', '我的快递丢了。', 'Bưu kiện của tôi bị mất rồi.', 'Danh từ'),
      makeVocab('st1-v2', '丢', 'HSK3', 'mất, thất lạc', 'to lose', '别把手机弄丢了。', 'Đừng làm mất điện thoại nhé.', 'Động từ'),
      makeVocab('st1-v3', '门口', 'HSK2', 'cửa ra vào', 'doorway / entrance', '快递放在门口了。', 'Bưu kiện đặt ở cửa ra vào rồi.', 'Danh từ')
    ],
    quiz: [
      makeQuiz(
        'st1-q1',
        '故事里发生了什么事情？',
        'Chuyện gì đã xảy ra trong câu chuyện?',
        'What happened in the story?',
        ['快递丢了，找不到包裹', 'Bưu kiện bị mất, không tìm thấy hàng', 'The package was lost and could not be found'],
        ['手机坏了', 'Điện thoại bị hỏng', 'The phone broke'],
        'Ngay đầu câu chuyện nhân vật phát hiện bưu kiện giao nhanh đã bị mất.',
        'At the start of the story, the character finds out the package is missing.'
      )
    ],
    mindmap: {
      id: 'st1-root',
      labelZh: '快递丢了',
      labelPinyin: 'Kuàidì diū le',
      labelVi: 'Mất Bưu Kiện',
      color: '#7D9B3A',
      children: [
        { id: 'st1-n1', labelZh: '发现快递不见', labelPinyin: 'Fāxiàn kuàidì bú jiàn', labelVi: 'Phát hiện mất hàng', color: '#F59E0B' },
        { id: 'st1-n2', labelZh: '联系寻找', labelPinyin: 'Liánxì xúnzhǎo', labelVi: 'Liên hệ tìm kiếm', color: '#10B981' }
      ]
    },
    studyGuide: makeStudyGuide(
      'Học từ vựng giao nhận hàng và cách hỏi thăm khi đồ bị thất lạc trong tiếng Trung.',
      'Learn everyday delivery vocabulary and how to ask about missing packages.',
      '00:00 - 01:30',
      '找快递',
      'Tìm bưu kiện',
      'Cách dùng bổ ngữ khả năng 到 trong 找不到.',
      '找 + 不 + 到',
      'HSK2',
      'Tìm không thấy (bổ ngữ khả năng phủ định).',
      'Unable to find.',
      '我在门口找不到我的快递。',
      'Tôi tìm ở cửa không thấy bưu kiện của mình.'
    )
  },
  {
    id: 'storytime-power-outage-hsk1',
    titleZh: 'Slow Chinese Story (HSK 1-2) | 停电了 | Power Outage',
    titleTraditional: 'Slow Chinese Story (HSK 1-2) | 停電了 | Power Outage',
    titlePinyin: 'Tíngdiàn le | Màn sù Zhōngwén gùshi',
    titleVi: 'HSK 1–2 | Mất Điện Rồi ⚡ | Storytime in Chinese',
    titleEn: 'Slow Chinese Story for Beginners (HSK 1-2) | Power Outage ⚡',
    descriptionVi:
      'Video từ kênh @StorytimeinChinese: câu chuyện ngắn HSK 1-2 về sự cố mất điện buổi tối, từ vựng cực dễ nhớ.',
    descriptionEn:
      'From @StorytimeinChinese: simple HSK 1-2 Mandarin story about an evening power outage.',
    youtubeId: 'EAq7KelTKKM',
    videoUrl: '',
    thumbnailUrl: 'https://i.ytimg.com/vi/EAq7KelTKKM/hqdefault.jpg',
    durationSeconds: 250,
    durationLabel: '04:10',
    hskLevel: 'HSK1',
    hskBadge: 'HSK 1-2',
    category: 'Beginner',
    tabSection: 'library',
    learnersCount: '20.1K',
    commentsCount: 27,
    uploader: 'Storytime in Chinese',
    createdAgo: '5d ago',
    tags: ['Beginner', 'Story', 'HSK1', 'HSK2'],
    subtitles: [],
    vocabulary: [
      makeVocab('st2-v1', '停电', 'HSK3', 'mất điện, cúp điện', 'power outage', '家里突然停电了。', 'Trong nhà đột nhiên mất điện rồi.', 'Động từ'),
      makeVocab('st2-v2', '黑', 'HSK2', 'tối, đen', 'dark / black', '房间里很黑。', 'Trong phòng rất tối.', 'Tính từ'),
      makeVocab('st2-v3', '手机', 'HSK2', 'điện thoại di động', 'mobile phone', '我用手机照亮。', 'Tôi dùng điện thoại soi sáng.', 'Danh từ')
    ],
    quiz: [
      makeQuiz(
        'st2-q1',
        '停电以后，房间里怎么样？',
        'Sau khi mất điện, trong phòng như thế nào?',
        'How was the room after the power went out?',
        ['很黑，没有灯', 'Rất tối, không có đèn', 'Very dark, no lights'],
        ['很亮', 'Rất sáng', 'Very bright'],
        'Khi mất điện, đèn tắt hết nên trong phòng rất tối.',
        'When the power goes out, the room becomes very dark.'
      )
    ],
    mindmap: {
      id: 'st2-root',
      labelZh: '停电了',
      labelPinyin: 'Tíngdiàn le',
      labelVi: 'Mất Điện Rồi',
      color: '#7D9B3A',
      children: [
        { id: 'st2-n1', labelZh: '突然停电', labelPinyin: 'Tūrán tíngdiàn', labelVi: 'Đột ngột mất điện', color: '#F59E0B' },
        { id: 'st2-n2', labelZh: '房间很黑', labelPinyin: 'Fángjiān hěn hēi', labelVi: 'Phòng rất tối', color: '#10B981' }
      ]
    },
    studyGuide: makeStudyGuide(
      'Bài luyện nghe HSK 1-2 với câu ngắn, diễn đạt trạng thái thay đổi bằng trợ từ 了.',
      'Beginner HSK 1-2 listening practice focusing on state change with 了.',
      '00:00 - 01:40',
      '突然停电了',
      'Đột nhiên mất điện',
      'Cách dùng 了 ở cuối câu biểu thị sự việc mới xảy ra.',
      '停电了',
      'HSK1',
      'Biểu thị trạng thái thay đổi hoặc sự việc vừa xảy ra.',
      'Indicates a change of state or completed action.',
      '家里突然停电了！',
      'Trong nhà đột nhiên mất điện rồi!'
    )
  },
  {
    id: 'mandarinlo-new-neighbor-hsk2',
    titleZh: 'HSK 2-3 | 我的新邻居 | My New Neighbor',
    titleTraditional: 'HSK 2-3 | 我的新鄰居 | My New Neighbor',
    titlePinyin: 'Wǒ de xīn línjū | HSK 2-3 Zhōngwén gùshi',
    titleVi: 'HSK 2–3 | Người Hàng Xóm Mới Của Tôi 🏡 | Mandarinlo',
    titleEn: 'HSK 2-3 | My New Neighbor 🏡 | 我的新邻居 | Learn Chinese Through Stories',
    descriptionVi:
      'Video từ kênh @Mandarinlochannel: câu chuyện về cô gái chuyển đến căn hộ mới và làm quen với hàng xóm.',
    descriptionEn:
      'From @Mandarinlochannel: story about moving to a new apartment and meeting a new neighbor.',
    youtubeId: 'gj07c8OiLJ0',
    videoUrl: '',
    thumbnailUrl: 'https://i.ytimg.com/vi/gj07c8OiLJ0/hqdefault.jpg',
    durationSeconds: 466,
    durationLabel: '07:46',
    hskLevel: 'HSK2',
    hskBadge: 'HSK 2-3',
    category: 'Education',
    tabSection: 'library',
    learnersCount: '18.2K',
    commentsCount: 34,
    uploader: 'Mandarinlo',
    createdAgo: '3d ago',
    tags: ['Beginner', 'Education', 'Story', 'HSK2', 'HSK3'],
    subtitles: [],
    vocabulary: [
      makeVocab('ml1-v1', '邻居', 'HSK3', 'hàng xóm', 'neighbor', '我搬家后认识了新邻居。', 'Sau khi chuyển nhà tôi quen hàng xóm mới.', 'Danh từ'),
      makeVocab('ml1-v2', '搬家', 'HSK3', 'chuyển nhà', 'move house', '上个星期我搬到了一个新家。', 'Tuần trước tôi chuyển đến nhà mới.', 'Động từ'),
      makeVocab('ml1-v3', '干净', 'HSK3', 'sạch sẽ', 'clean', '房子不大，但是很干净。', 'Nhà không lớn nhưng rất sạch sẽ.', 'Tính từ')
    ],
    quiz: [
      makeQuiz(
        'ml1-q1',
        '苏晴的新房子怎么样？',
        'Ngôi nhà mới của Tô Tình như thế nào?',
        "How is Su Qing's new house?",
        ['不大，但是很干净也很漂亮', 'Không lớn nhưng rất sạch sẽ và đẹp', 'Not big, but very clean and pretty'],
        ['很大但是很旧', 'Rất to nhưng rất cũ', 'Very big but very old'],
        'Trong bài Tô Tình nói: “房子不大，但是很干净，也很漂亮。”',
        'She says the house is not big, but very clean and pretty.'
      )
    ],
    mindmap: {
      id: 'ml1-root',
      labelZh: '我的新邻居',
      labelPinyin: 'Wǒ de xīn línjū',
      labelVi: 'Hàng Xóm Mới',
      color: '#7D9B3A',
      children: [
        { id: 'ml1-n1', labelZh: '搬到新家', labelPinyin: 'Bāndào xīn jiā', labelVi: 'Chuyển đến nhà mới', color: '#F59E0B' },
        { id: 'ml1-n2', labelZh: '认识邻居', labelPinyin: 'Rènshi línjū', labelVi: 'Làm quen hàng xóm', color: '#10B981' }
      ]
    },
    studyGuide: makeStudyGuide(
      'Luyện miêu tả nhà cửa, đồ nội thất và giao tiếp với hàng xóm mới bằng tiếng Trung HSK 2-3.',
      'Practice describing an apartment, furniture, and meeting neighbors.',
      '00:00 - 01:30',
      '介绍自己和新家',
      'Giới thiệu bản thân và nhà mới',
      'Cấu trúc 但是 (nhưng) và mô tả đồ vật trong phòng.',
      '不大，但是很干净',
      'HSK2',
      'Không lớn, nhưng rất sạch sẽ.',
      'Not big, but very clean.',
      '房子不大，但是很干净。',
      'Căn nhà không lớn, nhưng rất sạch sẽ.'
    )
  },
  {
    id: 'mandarinlo-fanqie-chaodan-shorts',
    titleZh: '你会做番茄炒蛋吗？🍅🥚',
    titleTraditional: '你會做番茄炒蛋嗎？🍅🥚',
    titlePinyin: 'Nǐ huì zuò fānqié chǎodàn ma?',
    titleVi: 'HSK 2 | Cách Nấu Trứng Xào Cà Chua Bằng Tiếng Trung 🍅🥚 | Mandarinlo',
    titleEn: 'Can you cook 番茄炒蛋? 🍅🥚Fānqié chǎodàn? #Learnchinese #mandarin',
    descriptionVi:
      'Video ngắn từ kênh @Mandarinlochannel: vừa học tiếng Trung vừa nấu món ăn gia đình quen thuộc nhất Trung Quốc.',
    descriptionEn:
      'Short video from @Mandarinlochannel: learn Mandarin while cooking tomato scrambled eggs.',
    youtubeId: 'Ej7WiqJRb7o',
    videoUrl: '',
    thumbnailUrl: 'https://i.ytimg.com/vi/Ej7WiqJRb7o/hqdefault.jpg',
    durationSeconds: 124,
    durationLabel: '02:04',
    hskLevel: 'HSK2',
    hskBadge: 'HSK 2-3',
    category: 'Education',
    tabSection: 'shorts',
    learnersCount: '13.2K',
    commentsCount: 22,
    uploader: 'Mandarinlo',
    createdAgo: '1d ago',
    tags: ['Beginner', 'Education', 'Culture', 'HSK2', 'HSK3'],
    subtitles: [],
    vocabulary: [
      makeVocab('ml2-v1', '番茄', 'HSK3', 'cà chua', 'tomato', '做番茄炒蛋需要两个番茄。', 'Làm trứng xào cà chua cần 2 quả cà chua.', 'Danh từ'),
      makeVocab('ml2-v2', '炒蛋', 'HSK3', 'trứng xào / trứng bác', 'scrambled eggs', '番茄炒蛋很好吃。', 'Trứng xào cà chua rất ngon.', 'Danh từ'),
      makeVocab('ml2-v3', '简单', 'HSK2', 'đơn giản', 'simple', '做这道菜其实很简单。', 'Làm món này thật ra rất đơn giản.', 'Tính từ')
    ],
    quiz: [
      makeQuiz(
        'ml2-q1',
        '视频里教大家做什么菜？',
        'Video hướng dẫn nấu món ăn gì?',
        'What dish does the video teach?',
        ['番茄炒蛋', 'Trứng xào cà chua', 'Tomato scrambled eggs'],
        ['蛋炒饭', 'Cơm chiên trứng', 'Egg fried rice'],
        'Video dạy làm món 番茄炒蛋 (trứng xào cà chua).',
        'The video teaches how to make 番茄炒蛋.'
      )
    ],
    mindmap: {
      id: 'ml2-root',
      labelZh: '番茄炒蛋',
      labelPinyin: 'Fānqié chǎodàn',
      labelVi: 'Trứng Xào Cà Chua',
      color: '#7D9B3A',
      children: [
        { id: 'ml2-n1', labelZh: '准备食材', labelPinyin: 'Zhǔnbèi shícái', labelVi: 'Chuẩn bị nguyên liệu', color: '#F59E0B' },
        { id: 'ml2-n2', labelZh: '简单易做', labelPinyin: 'Jiǎndān yì zuò', labelVi: 'Đơn giản dễ làm', color: '#10B981' }
      ]
    },
    studyGuide: makeStudyGuide(
      'Học các động từ nấu ăn cơ bản và cấu trúc 一边...一边... (vừa... vừa...).',
      'Learn cooking verbs and the structure 一边...一边... (while doing...).',
      '00:00 - 00:45',
      '一边学一边做',
      'Vừa học vừa làm',
      'Cấu trúc 一边 A 一边 B diễn tả 2 hành động diễn ra đồng thời.',
      '一边...一边...',
      'HSK2',
      'Vừa làm V1 vừa làm V2.',
      'Do V1 and V2 at the same time.',
      '我们一边学中文，一边做家常菜。',
      'Chúng ta vừa học tiếng Trung vừa nấu món ăn gia đình.'
    )
  },
  {
    id: 'cdp-sleep-stress-hsk4',
    titleZh: '房宽万间，卧榻三尺 | 缓解焦虑与睡眠的东方智慧',
    titleTraditional: '房寬萬間，臥榻三尺 | 緩解焦慮與睡眠的東方智慧',
    titlePinyin: 'Fáng kuān wàn jiān, wòtà sān chǐ | Chinese Daily Podcast',
    titleVi: 'HSK 4–5 | Nhà Rộng Vạn Gian, Giường Chỉ Ba Thước | Chinese Daily Podcast',
    titleEn: 'Ancient Chinese Wisdom for Sleep & Stress | Chinese Daily Podcast',
    descriptionVi:
      'Podcast từ kênh @ChineseDailyPodcast: luyện nghe tiếng Trung tự nhiên về cách giảm căng thẳng, buông bỏ lo âu và ngủ ngon.',
    descriptionEn:
      'From @ChineseDailyPodcast: natural Mandarin podcast on easing stress and sleeping better.',
    youtubeId: 'JUM04yRkIS0',
    videoUrl: '',
    thumbnailUrl: 'https://i.ytimg.com/vi/JUM04yRkIS0/hqdefault.jpg',
    durationSeconds: 909,
    durationLabel: '15:09',
    hskLevel: 'HSK4',
    hskBadge: 'HSK 4-5',
    category: 'Podcast',
    tabSection: 'explore',
    learnersCount: '29.4K',
    commentsCount: 61,
    uploader: 'Chinese Daily Podcast',
    createdAgo: '2d ago',
    tags: ['Podcast', 'Culture', 'Motivation', 'HSK4', 'HSK5'],
    subtitles: [],
    vocabulary: [
      makeVocab('cdp1-v1', '睡眠', 'HSK5', 'giấc ngủ', 'sleep', '好的睡眠非常重要。', 'Giấc ngủ ngon vô cùng quan trọng.', 'Danh từ'),
      makeVocab('cdp1-v2', '压力', 'HSK4', 'áp lực', 'stress / pressure', '工作压力不要太大。', 'Áp lực công việc đừng quá lớn.', 'Danh từ'),
      makeVocab('cdp1-v3', '智慧', 'HSK5', 'trí tuệ', 'wisdom', '古人的智慧让人思考。', 'Trí tuệ người xưa khiến ta suy ngẫm.', 'Danh từ')
    ],
    quiz: [
      makeQuiz(
        'cdp1-q1',
        '“房宽万间，卧榻三尺”想表达什么道理？',
        'Câu "Nhà rộng vạn gian, giường chỉ ba thước" muốn nói lên điều gì?',
        'What does "房宽万间，卧榻三尺" convey?',
        ['人真正需要的其实不多，知足才能安心', 'Con người thực sự không cần quá nhiều, biết đủ mới an tâm', 'What we truly need is little; contentment brings peace'],
        ['应该买很大的房子', 'Nên mua nhà thật to', 'One should buy a huge house'],
        'Dù nhà rộng đến đâu, khi ngủ cũng chỉ cần một chiếc giường nhỏ, nhắc nhở ta sống giản dị và bớt lo âu.',
        'No matter how big the house is, one only needs a small bed to sleep.'
      )
    ],
    mindmap: {
      id: 'cdp1-root',
      labelZh: '房宽万间，卧榻三尺',
      labelPinyin: 'Fáng kuān wàn jiān, wòtà sān chǐ',
      labelVi: 'Trí Tuệ Buông Bỏ Lo Âu',
      color: '#7D9B3A',
      children: [
        { id: 'cdp1-n1', labelZh: '减少焦虑', labelPinyin: 'Jiǎnshǎo jiāolǜ', labelVi: 'Giảm lo âu', color: '#F59E0B' },
        { id: 'cdp1-n2', labelZh: '知足常乐', labelPinyin: 'Zhīzú cháng lè', labelVi: 'Biết đủ thường vui', color: '#10B981' }
      ]
    },
    studyGuide: makeStudyGuide(
      'Podcast luyện nghe tốc độ tự nhiên giúp mở rộng vốn từ HSK 4-5 về tâm lý, giấc ngủ và triết lý sống.',
      'Natural-paced Mandarin podcast expanding HSK 4-5 vocabulary on stress and mindfulness.',
      '00:00 - 04:00',
      '静下心来',
      'Lắng lòng lại',
      'Cách dùng 终于 (cuối cùng thì) và từ vựng chủ đề thư giãn.',
      '终于 + Động từ + 了',
      'HSK3',
      'Cuối cùng cũng đã...',
      'Finally...',
      '现在终于有了一段属于自己的时间。',
      'Bây giờ cuối cùng cũng có một khoảng thời gian cho riêng mình.'
    )
  },
  {
    id: 'cdp-why-quit-learning-hsk4',
    titleZh: '为什么学中文越坚持越想放弃？ | Chinese Daily Podcast',
    titleTraditional: '為什麼學中文越堅持越想放棄？ | Chinese Daily Podcast',
    titlePinyin: 'Wèishénme xué Zhōngwén yuè jiānchí yuè xiǎng fàngqì?',
    titleVi: 'HSK 4–5 | Vì Sao Học Tiếng Trung Càng Kiên Trì Càng Muốn Bỏ Cuộc? | Chinese Daily Podcast',
    titleEn: 'Why You Want to Quit Learning Chinese | Chinese Daily Podcast',
    descriptionVi:
      'Podcast từ kênh @ChineseDailyPodcast: phân tích tâm lý "giai đoạn chững lại" khi học tiếng Trung và cách vượt qua.',
    descriptionEn:
      'From @ChineseDailyPodcast: why learners hit a plateau in Mandarin and how to overcome it.',
    youtubeId: 'UKUY_0HSRE8',
    videoUrl: '',
    thumbnailUrl: 'https://i.ytimg.com/vi/UKUY_0HSRE8/hqdefault.jpg',
    durationSeconds: 1004,
    durationLabel: '16:44',
    hskLevel: 'HSK4',
    hskBadge: 'HSK 4-5',
    category: 'Podcast',
    tabSection: 'explore',
    learnersCount: '22.7K',
    commentsCount: 54,
    uploader: 'Chinese Daily Podcast',
    createdAgo: '4d ago',
    tags: ['Podcast', 'Motivation', 'Education', 'HSK4', 'HSK5'],
    subtitles: [],
    vocabulary: [
      makeVocab('cdp2-v1', '坚持', 'HSK3', 'kiên trì', 'persist', '学语言最重要的是坚持。', 'Học ngôn ngữ quan trọng nhất là kiên trì.', 'Động từ'),
      makeVocab('cdp2-v2', '放弃', 'HSK4', 'từ bỏ', 'give up', '遇到困难不要轻易放弃。', 'Gặp khó khăn đừng dễ dàng bỏ cuộc.', 'Động từ'),
      makeVocab('cdp2-v3', '计划', 'HSK3', 'kế hoạch', 'plan', '定一个适合自己的学习计划。', 'Lập kế hoạch học tập phù hợp với bản thân.', 'Danh từ')
    ],
    quiz: [
      makeQuiz(
        'cdp2-q1',
        '学中文遇到瓶颈时应该怎么办？',
        'Khi học tiếng Trung gặp giai đoạn chững lại thì nên làm gì?',
        'What should you do when hitting a plateau in Mandarin?',
        ['调整节奏，先放松再继续坚持', 'Điều chỉnh nhịp độ, thư giãn một chút rồi kiên trì tiếp', 'Adjust your pace, relax, and keep going'],
        ['马上彻底放弃', 'Bỏ cuộc ngay lập tức', 'Quit immediately'],
        'Podcast khuyên người học nhận ra bức tường vô hình và điều chỉnh cách học thay vì bỏ cuộc.',
        'The podcast advises recognizing the invisible wall and adjusting your study rhythm.'
      )
    ],
    mindmap: {
      id: 'cdp2-root',
      labelZh: '坚持学中文',
      labelPinyin: 'Jiānchí xué Zhōngwén',
      labelVi: 'Kiên Trì Học Tiếng Trung',
      color: '#7D9B3A',
      children: [
        { id: 'cdp2-n1', labelZh: '遇到瓶颈', labelPinyin: 'Yùdào píngjǐng', labelVi: 'Gặp giai đoạn chững lại', color: '#F59E0B' },
        { id: 'cdp2-n2', labelZh: '调整方法', labelPinyin: 'Tiáozhěng fāngfǎ', labelVi: 'Điều chỉnh phương pháp', color: '#10B981' }
      ]
    },
    studyGuide: makeStudyGuide(
      'Luyện nghe tiếng Trung giao tiếp tự nhiên về động lực học tập và cấu trúc 越...越... (càng... càng...).',
      'Natural Mandarin listening practice on motivation and the pattern 越...越....',
      '00:00 - 04:00',
      '撞到看不见的墙',
      'Va vào bức tường vô hình',
      'Cấu trúc 越 A 越 B diễn tả mức độ tăng tiến.',
      '越...越...',
      'HSK3',
      'Càng ... lại càng ...',
      'The more..., the more...',
      '为什么越坚持越想放弃？',
      'Tại sao càng kiên trì lại càng muốn bỏ cuộc?'
    )
  }
];

function hydrateRealSubtitles(videos: VideoLesson[]): VideoLesson[] {
  const map = realSubtitlesMap as Record<
    string,
    { startTime: number; endTime: number; hanzi: string; vi: string; en: string }[]
  >;

  return videos.map((v) => {
    const realLines = map[v.youtubeId || ''] || map[v.id];
    if (!realLines || realLines.length === 0) return v;

    const hydratedSubtitles: SubtitleLine[] = realLines.map((line, idx) => {
      const tokens = segmentChineseSentenceToTokens(line.hanzi, v.hskLevel);
      const toneSeq = tokens.flatMap((t) => t.tones);
      const linePinyin = pinyin(line.hanzi, { toneType: 'symbol', type: 'string' });
      return {
        id: `${v.id}-real-${idx + 1}`,
        index: idx + 1,
        startTime: line.startTime,
        endTime: line.endTime,
        speaker: 'Narrator',
        speakerName: v.uploader,
        hanzi: line.hanzi,
        traditional: line.hanzi,
        pinyin: linePinyin,
        vi: line.vi,
        en: line.en,
        clozeTarget: tokens[Math.floor(tokens.length / 2)]?.hanzi || tokens[0]?.hanzi || '',
        referencePitch: generateReferencePitchFromTones(toneSeq.length ? toneSeq : [1, 2, 3, 4], 6),
        tokens
      };
    });

    return {
      ...v,
      subtitles: hydratedSubtitles
    };
  });
}

export const INITIAL_VIDEOS: VideoLesson[] = hydrateRealSubtitles(RAW_INITIAL_VIDEOS);

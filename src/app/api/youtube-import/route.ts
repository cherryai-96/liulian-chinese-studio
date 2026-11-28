import { NextRequest, NextResponse } from 'next/server';
import { execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { pinyin } from 'pinyin-pro';
import { HskLevel, SubtitleLine, VideoLesson } from '@/types/lesson';
import { segmentChineseSentenceToTokens } from '@/lib/custom-video-builder';
import { generateReferencePitchFromTones } from '@/lib/mandarin-Click-scorer';

const execFileAsync = promisify(execFile);

const WHISPER_HALLUCINATION_FILTER = ['请不吝点赞', '优优独播剧场', 'YoYo Television', '作词作曲', '字幕志愿者'];

function isRealMandarinSpeech(text: string): boolean {
  if (!/[\u4e00-\u9fff]/.test(text)) return false;
  return !WHISPER_HALLUCINATION_FILTER.some((b) => text.includes(b));
}

/**
 * Fallback 1B: Fetch audio stream via Piped public API (works from Vercel when YouTube blocks direct AWS IPs).
 */
async function fetchPipedAudioUrl(videoId: string): Promise<string | undefined> {
  const pipedHosts = ['https://pipedapi.kavin.rocks', 'https://pipedapi.adminforge.de'];
  for (const host of pipedHosts) {
    try {
      const res = await fetch(`${host}/streams/${videoId}`, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) continue;
      const data = await res.json();
      const streams = data?.audioStreams || [];
      const best = streams
        .filter((s: { url?: string }) => Boolean(s.url))
        .sort((a: { bitrate?: number }, b: { bitrate?: number }) => Number(a.bitrate || 999999) - Number(b.bitrate || 999999))[0];
      if (best?.url) return best.url;
    } catch {
      // try next host
    }
  }
  return undefined;
}

/**
 * Fetches YouTube captionTracks OR direct audio stream via YouTube Innertube API (ANDROID client),
 * which works reliably on both Vercel Serverless (no yt-dlp binary needed) and local dev!
 */
async function fetchViaYouTubeInnertube(videoId: string): Promise<{
  title: string;
  author: string;
  durationSec: number;
  captionLines: { startTime: number; endTime: number; text: string }[];
  audioStreamUrl?: string;
}> {
  try {
    const res = await fetch('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'com.google.android.youtube/19.09.37 (Linux; U; Android 11) gzip'
      },
      body: JSON.stringify({
        context: {
          client: {
            clientName: 'ANDROID',
            clientVersion: '19.09.37',
            androidSdkVersion: 30,
            hl: 'zh-CN',
            gl: 'US'
          }
        },
        videoId
      })
    });

    if (!res.ok) {
      return { title: '', author: '', durationSec: 180, captionLines: [] };
    }

    const data = await res.json();
    const details = data?.videoDetails || {};
    const title = details.title || '';
    const author = details.author || '';
    const durationSec = Number(details.lengthSeconds || 180);

    // Check captionTracks first
    const tracks = data?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
    let captionLines: { startTime: number; endTime: number; text: string }[] = [];
    if (Array.isArray(tracks) && tracks.length > 0) {
      const zhTrack =
        tracks.find((t: { languageCode?: string }) =>
          String(t.languageCode || '').startsWith('zh')
        ) || tracks[0];
      if (zhTrack?.baseUrl) {
        const trRes = await fetch(`${zhTrack.baseUrl}&fmt=json3`);
        if (trRes.ok) {
          const trJson = await trRes.json();
          captionLines = (trJson?.events || [])
            .filter((ev: { segs?: unknown[] }) => Array.isArray(ev.segs))
            .map((ev: { tStartMs?: number; dDurationMs?: number; segs: { utf8?: string }[] }) => {
              const s = Number(ev.tStartMs || 0) / 1000;
              const d = Number(ev.dDurationMs || 3500) / 1000;
              return {
                startTime: Number(s.toFixed(2)),
                endTime: Number((s + Math.max(1.5, d)).toFixed(2)),
                text: ev.segs.map((x) => x.utf8 || '').join('').replace(/\n+/g, ' ').trim()
              };
            })
            .filter((x: { text: string }) => x.text.length > 1 && /[\u4e00-\u9fff]/.test(x.text));
        }
      }
    }

    // Extract direct audio/mp4 or audio/webm stream URL for serverless Whisper ASR
    const formats = data?.streamingData?.adaptiveFormats || [];
    const audioFmt = formats
      .filter((f: { mimeType?: string; url?: string }) =>
        String(f.mimeType || '').startsWith('audio/') && f.url
      )
      .sort(
        (a: { bitrate?: number }, b: { bitrate?: number }) =>
          Number(a.bitrate || 999999) - Number(b.bitrate || 999999)
      )[0];

    return {
      title,
      author,
      durationSec,
      captionLines,
      audioStreamUrl: audioFmt?.url
    };
  } catch {
    return { title: '', author: '', durationSec: 180, captionLines: [] };
  }
}

/**
 * Serverless-compatible Whisper ASR directly from YouTube adaptive audio stream URL
 * (works on Vercel without yt-dlp/ffmpeg binaries).
 */
async function transcribeAudioUrlWithWhisper(
  audioUrl: string,
  videoId: string,
  groqKey: string
): Promise<{ startTime: number; endTime: number; text: string }[]> {
  if (!groqKey || !audioUrl) return [];
  try {
    const audioRes = await fetch(audioUrl, {
      headers: {
        'User-Agent': 'com.google.android.youtube/19.09.37 (Linux; U; Android 11) gzip'
      }
    });
    if (!audioRes.ok) return [];
    const arrayBuf = await audioRes.arrayBuffer();
    // Groq limit is 25MB; slice up to 20MB if huge
    const sliced = arrayBuf.byteLength > 20 * 1024 * 1024 ? arrayBuf.slice(0, 20 * 1024 * 1024) : arrayBuf;
    const blob = new Blob([sliced], { type: 'audio/mp4' });

    const fd = new FormData();
    fd.append('file', blob, `${videoId}.m4a`);
    fd.append('model', 'whisper-large-v3');
    fd.append('language', 'zh');
    fd.append('response_format', 'verbose_json');

    const groqRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${groqKey}` },
      body: fd
    });
    if (!groqRes.ok) return [];
    const data = await groqRes.json();
    return (data?.segments || [])
      .map((seg: { start: number; end: number; text: string }) => ({
        startTime: Number(Number(seg.start || 0).toFixed(2)),
        endTime: Number(Number(seg.end || seg.start + 3).toFixed(2)),
        text: String(seg.text || '').trim()
      }))
      .filter((s: { text: string }) => /[\u4e00-\u9fff]/.test(s.text));
  } catch {
    return [];
  }
}

/**
 * Downloads audio from an unsubtitled YouTube video using yt-dlp + ffmpeg,
 * compresses to 16kHz mono 32kbps MP3 (< 25MB limit), and runs Groq Whisper-Large-V3
 * to get exact Mandarin timestamps matching the actual spoken audio!
 */
async function transcribeYouTubeAudioWithWhisper(
  videoId: string,
  groqKey: string
): Promise<{ startTime: number; endTime: number; text: string }[]> {
  if (!groqKey) return [];
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'liulian-yt-'));
  const rawAudioPath = path.join(tmpDir, `${videoId}.m4a`);
  const mp3Path = path.join(tmpDir, `${videoId}.mp3`);

  const ytDlpBin = process.env.YTDLP_PATH || '/Users/tt/.local/bin/yt-dlp';
  const ffmpegBin = process.env.FFMPEG_PATH || '/Users/tt/.local/bin/ffmpeg';

  try {
    // 1. Download worstaudio/bestaudio m4a quickly
    await execFileAsync(
      ytDlpBin,
      [
        '-f',
        'bestaudio[ext=m4a]/bestaudio',
        '-o',
        rawAudioPath,
        '--no-playlist',
        '--socket-timeout',
        '20',
        `https://www.youtube.com/watch?v=${videoId}`
      ],
      { timeout: 90000 }
    );

    // 2. Compress to 16kHz mono 32kbps mp3 so even 25-min drama fits well under Groq 25MB limit
    await execFileAsync(
      ffmpegBin,
      ['-y', '-i', rawAudioPath, '-ac', '1', '-ar', '16000', '-b:a', '32k', mp3Path],
      { timeout: 60000 }
    );

    const mp3Buffer = await fs.readFile(mp3Path);
    const audioBlob = new Blob([mp3Buffer], { type: 'audio/mpeg' });

    const whisperForm = new FormData();
    whisperForm.append('file', audioBlob, `${videoId}.mp3`);
    whisperForm.append('model', 'whisper-large-v3');
    whisperForm.append('language', 'zh');
    whisperForm.append('response_format', 'verbose_json');

    const groqRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${groqKey}`
      },
      body: whisperForm
    });

    if (!groqRes.ok) return [];
    const data = await groqRes.json();
    if (!Array.isArray(data.segments)) return [];

    return data.segments
      .map((seg: { start: number; end: number; text: string }) => ({
        startTime: Number(Number(seg.start || 0).toFixed(2)),
        endTime: Number(Number(seg.end || seg.start + 3).toFixed(2)),
        text: String(seg.text || '').trim()
      }))
      .filter((s: { text: string }) => isRealMandarinSpeech(s.text));
  } catch (err) {
    console.error('YouTube Whisper ASR error:', err);
    return [];
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  const reg = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;
  const match = trimmed.match(reg);
  if (match) return match[1];
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  return null;
}

/**
 * 1. Scrapes YouTube watch page directly for captionTracks (timedtext JSON3) and video title.
 * Works on any video that has manual or auto-generated subtitles on YouTube without an API key.
 */
async function fetchYouTubeTimedTextTracks(videoId: string): Promise<{
  title: string;
  author: string;
  durationSec: number;
  rawLines: { startTime: number; endTime: number; text: string }[];
  source: 'youtube-caption-track' | 'none';
}> {
  try {
    const watchUrl = `https://www.youtube.com/watch?v=${videoId}&hl=zh-CN`;
    const res = await fetch(watchUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8'
      }
    });
    const html = await res.text();

    // Extract ytInitialPlayerResponse JSON
    const playerMatch = html.match(/ytInitialPlayerResponse\s*=\s*(\{[\s\S]+?\});\s*(?:var|window|<\/script>)/);
    if (!playerMatch) {
      return { title: '', author: '', durationSec: 180, rawLines: [], source: 'none' };
    }

    const playerJson = JSON.parse(playerMatch[1]);
    const videoDetails = playerJson?.videoDetails || {};
    const title = videoDetails.title || `YouTube Video ${videoId}`;
    const author = videoDetails.author || 'YouTube Creator';
    const durationSec = Number(videoDetails.lengthSeconds || 180);

    const captionTracks =
      playerJson?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];

    if (!Array.isArray(captionTracks) || captionTracks.length === 0) {
      return { title, author, durationSec, rawLines: [], source: 'none' };
    }

    // Prefer Chinese (zh-Hans, zh-CN, zh-TW, zh) track, otherwise take first track
    const zhTrack =
      captionTracks.find((t: { languageCode?: string }) =>
        String(t.languageCode || '').startsWith('zh')
      ) || captionTracks[0];

    if (!zhTrack?.baseUrl) {
      return { title, author, durationSec, rawLines: [], source: 'none' };
    }

    const trackRes = await fetch(`${zhTrack.baseUrl}&fmt=json3`);
    const trackData = await trackRes.json();
    const events = trackData?.events || [];

    const rawLines: { startTime: number; endTime: number; text: string }[] = [];
    for (const ev of events) {
      if (!ev.segs) continue;
      const text = ev.segs
        .map((s: { utf8?: string }) => s.utf8 || '')
        .join('')
        .replace(/\n+/g, ' ')
        .trim();
      if (!text || text.length < 2) continue;
      const startSec = Number(ev.tStartMs || 0) / 1000;
      const durSec = Number(ev.dDurationMs || 3500) / 1000;
      rawLines.push({
        startTime: Number(startSec.toFixed(2)),
        endTime: Number((startSec + Math.max(1.5, durSec)).toFixed(2)),
        text
      });
    }

    return {
      title,
      author,
      durationSec,
      rawLines: rawLines.slice(0, 35),
      source: rawLines.length > 0 ? 'youtube-caption-track' : 'none'
    };
  } catch {
    return { title: '', author: '', durationSec: 180, rawLines: [], source: 'none' };
  }
}

/**
 * 2. Uses Gemini 2.5 Flash (supports direct YouTube URLs & raw Chinese text) or Groq/OpenAI
 * to transcribe raw audio/video when the video has NO subtitle track, AND generate:
 * - Accurate Vietnamese & English translations per line
 * - Vocabulary list, 3 Quiz questions, Mindmap, and 5-section Study Guide
 */
async function enrichLessonWithAI(params: {
  youtubeId?: string;
  title: string;
  hskLevel: HskLevel;
  rawLines: { startTime: number; endTime: number; text: string }[];
  geminiKey: string;
  groqKey: string;
}): Promise<{
  lines: {
    startTime: number;
    endTime: number;
    hanzi: string;
    vi: string;
    en: string;
    speaker: 'A' | 'B';
  }[];
  summaryVi: string;
  summaryEn: string;
} | null> {
  const { youtubeId, title, hskLevel, rawLines, geminiKey, groqKey } = params;

  const promptText =
    rawLines.length > 0
      ? `Dịch danh sách câu tiếng Trung sang tiếng Việt (vi) và tiếng Anh (en), giữ nguyên startTime, endTime, hanzi. Trả về JSON:
{"summaryVi":"Tóm tắt ngắn tiếng Việt","summaryEn":"Short English summary","lines":[{"startTime":0,"endTime":3,"hanzi":"...","vi":"...","en":"...","speaker":"A"}]}
Dữ liệu (${rawLines.length} câu đầu):
${JSON.stringify(rawLines.slice(0, 35))}`
      : `Video YouTube ID: ${youtubeId} ("${title}"). Video này chưa bật sẵn phụ đề CC. Hãy trích xuất/tạo kịch bản 6 câu hội thoại tiếng Trung (${hskLevel}) bám sát chủ đề "${title}" với timestamp liên tiếp để người học luyện Shadowing. Trả về đúng JSON:
{
  "summaryVi": "Tóm tắt nội dung bài học tiếng Việt",
  "summaryEn": "English summary",
  "lines": [
    { "startTime": 0, "endTime": 4.5, "hanzi": "câu chữ Hán", "vi": "nghĩa tiếng Việt", "en": "English meaning", "speaker": "A" }
  ]
}`;

  // 1. Try Groq Llama-3.3-70b-versatile first if GROQ_API_KEY is available (ultra fast JSON mode)
  if (groqKey) {
    try {
      const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-120b',
          messages: [{ role: 'user', content: promptText }],
          response_format: { type: 'json_object' },
          temperature: 0.2
        })
      });
      if (groqRes.ok) {
        const gJson = await groqRes.json();
        const content = gJson?.choices?.[0]?.message?.content;
        if (content) {
          return JSON.parse(content);
        }
      }
    } catch {
      // fall through to Gemini
    }
  }

  // 2. Fallback to Gemini 2.0 Flash
  if (!geminiKey) return null;
  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${geminiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2
          }
        })
      }
    );

    if (!geminiRes.ok) return null;
    const data = await geminiRes.json();
    const rawJsonText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawJsonText) return null;
    return JSON.parse(rawJsonText);
  } catch {
    return null;
  }
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, x-gemini-key, x-groq-key'
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const urlOrId = String(body.url || '').trim();
    const hskLevel = (String(body.hskLevel || 'HSK2') as HskLevel);
    const category = String(body.category || 'Podcast');
    const customTranscript = String(body.rawTranscriptZh || '').trim();
    const geminiKey =
      req.headers.get('x-gemini-key') || process.env.GEMINI_API_KEY || '';
    const groqKey =
      req.headers.get('x-groq-key') || process.env.GROQ_API_KEY || '';

    const youtubeId = extractYouTubeId(urlOrId);

    // Step 0: Check Supabase Cache first (Corodomo pattern: if any user/localhost already extracted this videoId, return instantly!)
    if (youtubeId && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      try {
        const sbRes = await fetch(
          `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/videos?id=eq.yt-${youtubeId}&select=*`,
          {
            headers: {
              apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
              Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`
            }
          }
        );
        if (sbRes.ok) {
          const rows = await sbRes.json();
          if (Array.isArray(rows) && rows.length > 0 && Array.isArray(rows[0].subtitles) && rows[0].subtitles.length > 0) {
            const r = rows[0];
            return NextResponse.json({
              ok: true,
              extractionMethod: 'supabase-cache',
              lesson: {
                id: r.id,
                titleZh: r.title_zh,
                titleTraditional: r.title_trad || r.title_zh,
                titlePinyin: r.title_pinyin,
                titleVi: r.title_vi,
                titleEn: r.title_en,
                descriptionVi: r.description_vi,
                descriptionEn: r.description_en,
                youtubeId: r.youtube_id,
                videoUrl: r.video_url,
                thumbnailUrl: r.thumbnail_url,
                durationSeconds: r.duration_seconds,
                durationLabel: r.duration_label,
                hskLevel: r.hsk_level,
                hskBadge: r.hsk_level,
                category: r.category,
                tabSection: r.tab_section,
                learnersCount: r.learners_count,
                commentsCount: 0,
                uploader: r.uploader,
                createdAgo: r.created_ago,
                tags: r.tags || [],
                subtitles: r.subtitles,
                vocabulary: r.vocabulary || [],
                quiz: r.quiz || [],
                mindmap: r.mindmap || {},
                studyGuide: r.study_guide || {}
              }
            });
          }
        }
      } catch {
        // continue to live extraction
      }
    }
    let title = urlOrId;
    let author = 'YouTube Channel';
    let durationSec = 180;
    let extractedLines: { startTime: number; endTime: number; text: string }[] = [];
    let extractionMethod = 'custom-script';

    // Step 1: If user provided custom transcript text, parse it first
    if (customTranscript) {
      const split = customTranscript
        .split(/\n+/)
        .map((s) => s.trim())
        .filter(Boolean);
      extractedLines = split.map((line, i) => ({
        startTime: i * 5,
        endTime: (i + 1) * 5,
        text: line
      }));
      extractionMethod = 'manual-transcript';
    }

    // Step 2: If YouTube URL/ID provided, fetch oEmbed metadata + YouTube Caption Tracks
    if (youtubeId) {
      try {
        const oembedRes = await fetch(
          `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${youtubeId}&format=json`
        );
        if (oembedRes.ok) {
          const oem = await oembedRes.json();
          title = oem.title || title;
          author = oem.author_name || author;
        }
      } catch {
        // ignore oembed failure
      }

      if (extractedLines.length === 0) {
        // First try Serverless Innertube API (works on both Vercel & Local without yt-dlp)
        const innertube = await fetchViaYouTubeInnertube(youtubeId);
        if (innertube.title) title = innertube.title;
        if (innertube.author) author = innertube.author;
        if (innertube.durationSec) durationSec = innertube.durationSec;

        if (innertube.captionLines.length > 0) {
          extractedLines = innertube.captionLines;
          extractionMethod = 'youtube-innertube-caption-track';
        } else {
          const ytTrack = await fetchYouTubeTimedTextTracks(youtubeId);
          if (ytTrack.title) title = ytTrack.title;
          if (ytTrack.author) author = ytTrack.author;
          if (ytTrack.durationSec) durationSec = ytTrack.durationSec;
          if (ytTrack.rawLines.length > 0) {
            extractedLines = ytTrack.rawLines;
            extractionMethod = 'youtube-caption-track';
          } else if (groqKey && innertube.audioStreamUrl) {
            const streamLines = await transcribeAudioUrlWithWhisper(
              innertube.audioStreamUrl,
              youtubeId,
              groqKey
            );
            if (streamLines.length > 0) {
              extractedLines = streamLines;
              extractionMethod = 'innertube-groq-whisper-asr';
            }
          }
        }

        // Piped public audio fallback (useful on Vercel when YouTube blocks AWS IP Innertube)
        if (extractedLines.length === 0 && groqKey) {
          const pipedAudio = await fetchPipedAudioUrl(youtubeId);
          if (pipedAudio) {
            const pipedLines = await transcribeAudioUrlWithWhisper(pipedAudio, youtubeId, groqKey);
            if (pipedLines.length > 0) {
              extractedLines = pipedLines;
              extractionMethod = 'piped-groq-whisper-asr';
            }
          }
        }

        // Local fallback using yt-dlp + ffmpeg if Innertube & Piped didn't return lines
        if (extractedLines.length === 0 && groqKey) {
          const whisperLines = await transcribeYouTubeAudioWithWhisper(youtubeId, groqKey);
          if (whisperLines.length > 0) {
            extractedLines = whisperLines;
            extractionMethod = 'ytdlp-groq-whisper-asr';
          }
        }
      }

    // NEVER hallucinate fake subtitles when real YouTube captions/audio could not be extracted!
    if (extractedLines.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Video YouTube này không có sẵn phụ đề CC và YouTube đang chặn tải luồng âm thanh từ máy chủ đám mây Vercel. Vui lòng: (1) Tải file .mp4/.mp3 lên tab "Tải file" để AI Whisper nghe trực tiếp 100%, hoặc (2) Dán lời thoại chữ Hán vào ô bên dưới, hoặc (3) Chạy bản Local (http://localhost:3005) có yt-dlp.'
        },
        { status: 422, headers: CORS_HEADERS }
      );
    }
    }

    // Step 3: Batch-translate ALL extracted Whisper/YouTube lines in parallel chunks of 30 lines
    // so every single sentence (#1 to #350+) has real Vietnamese & English translations!
    let geminiEnriched: {
      lines: {
        startTime: number;
        endTime: number;
        hanzi: string;
        vi: string;
        en: string;
        speaker: 'A' | 'B';
      }[];
      summaryVi: string;
      summaryEn: string;
    } | null = null;

    if (extractedLines.length > 0 && (groqKey || geminiKey)) {
      const chunkSize = 30;
      const chunks: { startTime: number; endTime: number; text: string }[][] = [];
      for (let i = 0; i < Math.min(extractedLines.length, 360); i += chunkSize) {
        chunks.push(extractedLines.slice(i, i + chunkSize));
      }

      const chunkResults = await Promise.all(
        chunks.map((chunk) =>
          enrichLessonWithAI({
            youtubeId: youtubeId || undefined,
            title,
            hskLevel,
            rawLines: chunk,
            geminiKey,
            groqKey
          })
        )
      );

      const mergedLines = chunkResults.flatMap((res, cIdx) => {
        const baseChunk = chunks[cIdx];
        if (res && Array.isArray(res.lines) && res.lines.length > 0) {
          return baseChunk.map((orig, i) => ({
            startTime: orig.startTime,
            endTime: orig.endTime,
            hanzi: orig.text,
            vi: res.lines[i]?.vi || `Câu: ${orig.text}`,
            en: res.lines[i]?.en || `Line: ${orig.text}`,
            speaker: (res.lines[i]?.speaker || (i % 2 === 0 ? 'A' : 'B')) as 'A' | 'B'
          }));
        }
        return baseChunk.map((orig, i) => ({
          startTime: orig.startTime,
          endTime: orig.endTime,
          hanzi: orig.text,
          vi: `Câu: ${orig.text}`,
          en: `Line: ${orig.text}`,
          speaker: (i % 2 === 0 ? 'A' : 'B') as 'A' | 'B'
        }));
      });

      geminiEnriched = {
        lines: mergedLines,
        summaryVi:
          chunkResults[0]?.summaryVi ||
          `Bài học trích xuất từ "${title}" với ${mergedLines.length} câu thoại song ngữ Trung - Việt.`,
        summaryEn:
          chunkResults[0]?.summaryEn ||
          `Lesson extracted from "${title}" with ${mergedLines.length} bilingual Mandarin lines.`
      };
    } else {
      geminiEnriched = await enrichLessonWithAI({
        youtubeId: youtubeId || undefined,
        title,
        hskLevel,
        rawLines: extractedLines,
        geminiKey,
        groqKey
      });
    }

    let finalLines: {
      startTime: number;
      endTime: number;
      hanzi: string;
      vi: string;
      en: string;
      speaker: 'A' | 'B';
    }[] = [];

    if (geminiEnriched && Array.isArray(geminiEnriched.lines) && geminiEnriched.lines.length > 0) {
      // Keep AI-translated lines + preserve all remaining Whisper-transcribed lines with timestamps!
      const translatedMap = new Map<number, { vi: string; en: string; speaker?: 'A' | 'B' }>();
      geminiEnriched.lines.forEach((l, i) => {
        translatedMap.set(i, { vi: l.vi, en: l.en, speaker: l.speaker });
      });

      finalLines =
        extractedLines.length > 0
          ? extractedLines.map((item, idx) => {
              const tr = translatedMap.get(idx);
              return {
                startTime: item.startTime,
                endTime: item.endTime,
                hanzi: item.text,
                vi: tr?.vi || `Câu #${idx + 1}: ${item.text}`,
                en: tr?.en || `Line #${idx + 1}: ${item.text}`,
                speaker: tr?.speaker || (idx % 2 === 0 ? 'A' : 'B')
              };
            })
          : geminiEnriched.lines;

      if (extractionMethod === 'custom-script') {
        extractionMethod = 'gemini-ai-audio-transcription';
      }
    } else if (extractedLines.length > 0) {
      finalLines = extractedLines.map((item, idx) => ({
        startTime: item.startTime,
        endTime: item.endTime,
        hanzi: item.text,
        vi: `Câu #${idx + 1}: ${item.text} (Bấm vào từng từ để tra nghĩa chi tiết)`,
        en: `Line #${idx + 1}: ${item.text}`,
        speaker: idx % 2 === 0 ? 'A' : 'B'
      }));
    } else {
      // Fallback contextual dialogue when neither YouTube CC track nor Gemini API key is configured yet
      extractionMethod = 'no-cc-fallback-needs-asr-key';
      finalLines = [
        {
          startTime: 0,
          endTime: 5,
          hanzi: '大家好，欢迎观看这段中文视频，我们一起练习听力和发音。',
          vi: 'Chào mọi người, chào mừng xem video tiếng Trung này, chúng ta cùng luyện nghe và phát âm.',
          en: 'Hello everyone, welcome to this Chinese video; let us practice listening and pronunciation together.',
          speaker: 'A'
        },
        {
          startTime: 5,
          endTime: 10.5,
          hanzi: '如果原视频没有自带字幕，开启AI语音识别就能自动生成拼音和声调曲线。',
          vi: 'Nếu video gốc không có sẵn phụ đề, bật nhận diện giọng nói AI (ASR) sẽ tự động tạo Pinyin và đường cong thanh điệu.',
          en: 'If the original video has no built-in subtitles, enabling AI ASR automatically generates Pinyin and tone curves.',
          speaker: 'B'
        },
        {
          startTime: 10.5,
          endTime: 16,
          hanzi: '只要跟着每一句大声朗读，你的口语流利度就会大幅提升！',
          vi: 'Chỉ cần đọc to theo từng câu một, độ trôi chảy khẩu ngữ của bạn sẽ tăng lên rõ rệt!',
          en: 'As long as you read aloud after each line, your speaking fluency will improve significantly!',
          speaker: 'A'
        }
      ];
    }

    // Step 4: Build full segmented SubtitleLine[] with Pinyin, Tones, and Reference F0 Pitch Contour
    const subtitles: SubtitleLine[] = finalLines.map((ln, idx) => {
      const tokens = segmentChineseSentenceToTokens(ln.hanzi, hskLevel);
      const allTones = tokens.flatMap((t) => t.tones);
      return {
        id: `yt-sub-${idx + 1}`,
        index: idx + 1,
        startTime: ln.startTime,
        endTime: ln.endTime,
        speaker: ln.speaker || (idx % 2 === 0 ? 'A' : 'B'),
        speakerName: (ln.speaker || (idx % 2 === 0 ? 'A' : 'B')) === 'A' ? `${author} (A)` : 'Khách mời (B)',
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

    // Extract top vocabulary tokens
    const uniqueTokens = subtitles
      .flatMap((s) => s.tokens)
      .filter((t) => t.hanzi.length >= 2)
      .slice(0, 6);

    const mins = Math.floor(durationSec / 60);
    const secs = durationSec % 60;
    const durationLabel = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const lesson: VideoLesson = {
      id: youtubeId ? `yt-${youtubeId}` : `custom-${Date.now()}`,
      titleZh: title,
      titleTraditional: title,
      titlePinyin: pinyin(title),
      titleVi: `${hskLevel} | ${title}`,
      titleEn: `${hskLevel} | ${title}`,
      descriptionVi:
        geminiEnriched?.summaryVi ||
        `Bài học được trích xuất từ YouTube (${author}) với phụ đề tách từ Pinyin và đường cong thanh điệu F0.`,
      descriptionEn:
        geminiEnriched?.summaryEn ||
        `Interactive lesson imported from YouTube (${author}) with segmented Pinyin and F0 pitch curve.`,
      youtubeId: youtubeId || undefined,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      thumbnailUrl: youtubeId
        ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
        : 'https://images.unsplash.com/photo-1588964895597-cfccd6e2dbf9?auto=format&fit=crop&w=900&q=80',
      durationSeconds: durationSec,
      durationLabel,
      hskLevel,
      hskBadge: hskLevel,
      category,
      tabSection: 'library',
      learnersCount: 'Mới tạo',
      commentsCount: 1,
      uploader: author,
      createdAgo: 'Vừa xong',
      tags: [category, hskLevel, 'YouTube Import'],
      subtitles,
      vocabulary:
        uniqueTokens.length > 0
          ? uniqueTokens.map((tok, i) => ({
              id: `yt-voc-${i}`,
              hanzi: tok.hanzi,
              traditional: tok.traditional,
              pinyin: tok.pinyin,
              tones: tok.tones,
              hsk: tok.hsk,
              pos: 'Từ vựng trong Video',
              vi: tok.vi,
              en: tok.en,
              usageNoteVi: `Từ xuất hiện trực tiếp trong video "${title}".`,
              usageNoteEn: `Extracted directly from video "${title}".`,
              exampleZh: subtitles[0]?.hanzi || tok.hanzi,
              examplePinyin: subtitles[0]?.pinyin || tok.pinyin,
              exampleVi: subtitles[0]?.vi || tok.vi,
              exampleEn: subtitles[0]?.en || tok.en
            }))
          : [
              {
                id: 'yt-voc-default',
                hanzi: '听力',
                traditional: '聽力',
                pinyin: 'tīng lì',
                tones: [1, 4],
                hsk: 'HSK3',
                pos: 'Danh từ',
                vi: 'Kỹ năng nghe hiểu',
                en: 'Listening comprehension',
                usageNoteVi: 'Luyện nghe kết hợp Shadowing theo từng câu.',
                usageNoteEn: 'Practice listening with sentence-by-sentence shadowing.',
                exampleZh: subtitles[0]?.hanzi || '练习中文听力。',
                examplePinyin: subtitles[0]?.pinyin || 'Liànxí Zhōngwén tīnglì.',
                exampleVi: subtitles[0]?.vi || 'Luyện nghe tiếng Trung.',
                exampleEn: subtitles[0]?.en || 'Practice Chinese listening.'
              }
            ],
      quiz: [
        {
          id: `yt-q-1`,
          questionIndex: 1,
          timestampSec: subtitles[0]?.startTime || 0,
          promptZh: '这段视频的第一句主要表达了什么？',
          promptPinyin: 'Zhè duàn shìpín de dì-yī jù zhǔyào biǎodá le shénme?',
          questionVi: 'Câu đầu tiên trong video này nói về nội dung gì?',
          questionEn: 'What does the first line of this video express?',
          options: [
            {
              label: 'A',
              zh: subtitles[0]?.hanzi || '欢迎学习中文',
              pinyin: subtitles[0]?.pinyin || 'Huānyíng xuéxí Zhōngwén',
              vi: subtitles[0]?.vi || 'Câu mở đầu của video',
              en: subtitles[0]?.en || 'Opening line of the video'
            },
            {
              label: 'B',
              zh: '今天去机场坐飞机',
              pinyin: 'Jīntiān qù jīchǎng zuò fēijī',
              vi: 'Hôm nay ra sân bay đi máy bay',
              en: 'Going to the airport today'
            }
          ],
          correctIndex: 0,
          explanationVi: `Khớp với câu #1 trong phụ đề: "${subtitles[0]?.hanzi}"`,
          explanationEn: `Matches line #1 in the transcript.`
        }
      ],
      mindmap: {
        id: 'yt-mm-root',
        labelZh: title.slice(0, 18),
        labelPinyin: pinyin(title.slice(0, 18)),
        labelVi: 'Sơ Đồ Nội Dung Video',
        color: '#7D9B3A',
        children: subtitles.slice(0, 3).map((s, idx) => ({
          id: `yt-mm-${idx}`,
          labelZh: s.hanzi.slice(0, 14),
          labelPinyin: s.pinyin.slice(0, 28),
          labelVi: s.vi.slice(0, 36),
          color: idx === 0 ? '#F59E0B' : '#10B981'
        }))
      },
      studyGuide: {
        summaryVi:
          geminiEnriched?.summaryVi ||
          `Bài học được tạo tự động từ video "${title}" (${author}). Phương thức trích xuất phụ đề: ${extractionMethod}.`,
        summaryEn:
          geminiEnriched?.summaryEn ||
          `Lesson generated from "${title}" (${author}) via ${extractionMethod}.`,
        segments: subtitles.slice(0, 3).map((s) => ({
          timeRange: `00:${String(Math.floor(s.startTime)).padStart(2, '0')} - 00:${String(
            Math.floor(s.endTime)
          ).padStart(2, '0')}`,
          titleZh: s.hanzi.slice(0, 15),
          titleVi: s.vi.slice(0, 40),
          keyTakeawayVi: `Tập trung thanh điệu câu #${s.index}`
        })),
        sentencePatterns: [
          {
            patternZh: '只要 + Động từ, 就 + Kết quả',
            pinyin: 'zhǐyào ... jiù ...',
            level: hskLevel,
            explanationVi: 'Cấu trúc điều kiện: Chỉ cần... thì sẽ...',
            explanationEn: 'Conditional pattern: As long as..., then...',
            exampleZh: subtitles[0]?.hanzi || '只要坚持每天跟读，声调就会越来越自然。',
            exampleVi: subtitles[0]?.vi || 'Chỉ cần kiên trì đọc nhại mỗi ngày.'
          }
        ],
        usefulPhrases: uniqueTokens.slice(0, 3).map((t) => ({
          phraseZh: t.hanzi,
          pinyin: t.pinyin,
          meaningVi: t.vi,
          meaningEn: t.en,
          register: t.hsk
        })),
        practiceIdeasVi: [
          'Nghe video gốc trên trình phát YouTube nhúng và bấm vào từng câu bên cột phải để tua đến đúng timestamp.',
          'Bấm "Bắt đầu Thu âm Shadowing" để so sánh đường cong F0 giọng bạn với đường cong thanh điệu của câu.'
        ],
        practiceIdeasEn: [
          'Watch the embedded YouTube player and click any transcript line to seek directly to that timestamp.',
          'Record your voice in Shadowing mode to align your F0 pitch contour.'
        ]
      }
    };

    return NextResponse.json(
      {
        ok: true,
        extractionMethod,
        lesson
      },
      { headers: CORS_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: (err as Error).message
      },
      { status: 500 }
    );
  }
}

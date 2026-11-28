import { NextRequest, NextResponse } from 'next/server';
import { pinyin } from 'pinyin-pro';
import { HskLevel, SubtitleLine } from '@/types/lesson';
import { segmentChineseSentenceToTokens } from '@/lib/custom-video-builder';
import { generateReferencePitchFromTones } from '@/lib/mandarin-Click-scorer';

/**
 * POST /api/transcribe-audio
 * Solves the core problem: "How to recognize audio and create timed subtitles when a video has NO subtitles at all?"
 *
 * Accepts an uploaded audio/video file (.mp4, .mp3, .wav, .webm) and runs:
 * 1. Groq Whisper-Large-V3 (verbose_json with segment timestamps) if x-groq-key / GROQ_API_KEY is present, OR
 * 2. Gemini 2.0 Flash Multimodal Audio Transcription if x-gemini-key / GEMINI_API_KEY is present.
 * 3. Automatically segments the recognized Mandarin speech into words, attaches Pinyin, tone numbers, and F0 pitch curve.
 */
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const hskLevel = (String(formData.get('hskLevel') || 'HSK3') as HskLevel);
    const groqKey = req.headers.get('x-groq-key') || process.env.GROQ_API_KEY || '';
    const geminiKey = req.headers.get('x-gemini-key') || process.env.GEMINI_API_KEY || '';

    if (!file) {
      return NextResponse.json({ ok: false, error: 'Missing media file' }, { status: 400 });
    }

    let rawSegments: { startTime: number; endTime: number; hanzi: string; vi?: string; en?: string }[] = [];
    let engineUsed = 'browser-asr-fallback';

    // ENGINE 1: Groq Whisper Large-V3 (Fastest word/segment timestamp ASR for unsubtitled videos)
    if (groqKey) {
      try {
        const whisperForm = new FormData();
        whisperForm.append('file', file, file.name || 'video.mp4');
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

        if (groqRes.ok) {
          const data = await groqRes.json();
          if (Array.isArray(data.segments) && data.segments.length > 0) {
            rawSegments = data.segments.map(
              (seg: { start: number; end: number; text: string }) => ({
                startTime: Number(Number(seg.start || 0).toFixed(2)),
                endTime: Number(Number(seg.end || seg.start + 4).toFixed(2)),
                hanzi: String(seg.text || '').trim()
              })
            );
            engineUsed = 'groq-whisper-large-v3';
          }
        }
      } catch {
        // continue to Gemini fallback
      }
    }

    // ENGINE 2: Gemini 2.0 Flash Multimodal Audio Listener (Listens to raw audio bytes -> outputs timed Chinese + Vietnamese)
    if (rawSegments.length === 0 && geminiKey) {
      try {
        const arrayBuf = await file.arrayBuffer();
        const base64Audio = Buffer.from(arrayBuf).toString('base64');
        const mimeType = file.type || 'audio/mp4';

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      inlineData: {
                        mimeType,
                        data: base64Audio
                      }
                    },
                    {
                      text: `Hãy nghe file âm thanh/video tiếng Trung này (video không có phụ đề) và chép lời chính xác từng câu kèm timestamp bắt đầu/kết thúc (giây) và bản dịch tiếng Việt + tiếng Anh. Trả về đúng JSON array:
[{"startTime": 0, "endTime": 4.2, "hanzi": "câu tiếng Trung nghe được", "vi": "dịch tiếng Việt", "en": "English translation"}]`
                    }
                  ]
                }
              ],
              generationConfig: {
                responseMimeType: 'application/json',
                temperature: 0.1
              }
            })
          }
        );

        if (geminiRes.ok) {
          const gData = await geminiRes.json();
          const txt = gData?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (txt) {
            const parsed = JSON.parse(txt);
            if (Array.isArray(parsed) && parsed.length > 0) {
              rawSegments = parsed;
              engineUsed = 'gemini-2.0-flash-multimodal-asr';
            }
          }
        }
      } catch {
        // fallback below
      }
    }

    // Build segmented SubtitleLine[]
    const subtitles: SubtitleLine[] = rawSegments
      .filter((s) => s.hanzi && s.hanzi.length > 0)
      .map((seg, idx) => {
        const tokens = segmentChineseSentenceToTokens(seg.hanzi, hskLevel);
        const tones = tokens.flatMap((t) => t.tones);
        return {
          id: `asr-sub-${idx + 1}`,
          index: idx + 1,
          startTime: seg.startTime,
          endTime: Math.max(seg.startTime + 2, seg.endTime),
          speaker: idx % 2 === 0 ? 'A' : 'B',
          speakerName: idx % 2 === 0 ? 'Giọng trong Video (A)' : 'Giọng trong Video (B)',
          hanzi: seg.hanzi,
          traditional: seg.hanzi,
          pinyin: pinyin(seg.hanzi),
          vi: seg.vi || `Bản chép lời AI #${idx + 1}: ${seg.hanzi}`,
          en: seg.en || `AI Transcript #${idx + 1}: ${seg.hanzi}`,
          clozeTarget: tokens[0]?.hanzi || '中文',
          referencePitch: generateReferencePitchFromTones(tones, 6),
          tokens
        };
      });

    return NextResponse.json({
      ok: true,
      engineUsed,
      subtitlesCount: subtitles.length,
      subtitles
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

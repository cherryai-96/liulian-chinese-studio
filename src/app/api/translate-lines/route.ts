import { NextRequest, NextResponse } from 'next/server';

interface LineToTranslate {
  index: number;
  hanzi: string;
}

/**
 * POST /api/translate-lines
 * Translates batches of Mandarin subtitle lines into natural Vietnamese & English
 * using Groq Llama-3.3-70B (or Gemini 2.0 Flash fallback).
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const lines: LineToTranslate[] = Array.isArray(body.lines) ? body.lines : [];
    const contextTitle = String(body.title || 'Chinese Video');
    const groqKey = req.headers.get('x-groq-key') || process.env.GROQ_API_KEY || '';
    const geminiKey = req.headers.get('x-gemini-key') || process.env.GEMINI_API_KEY || '';

    if (lines.length === 0) {
      return NextResponse.json({ ok: true, translations: [] });
    }

    const prompt = `Bạn là biên dịch viên phim/video Hoa-Việt chuyên nghiệp. Dịch chính xác và tự nhiên từng câu tiếng Trung từ "${contextTitle}" sang tiếng Việt (vi) và tiếng Anh (en).
Trả về đúng JSON object: {"translations":[{"index":1,"vi":"...","en":"..."}]}
Danh sách câu:
${JSON.stringify(lines.slice(0, 40))}`;

    if (groqKey) {
      try {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${groqKey}`
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [{ role: 'user', content: prompt }],
            response_format: { type: 'json_object' },
            temperature: 0.2
          })
        });
        if (res.ok) {
          const data = await res.json();
          const parsed = JSON.parse(data?.choices?.[0]?.message?.content || '{}');
          if (Array.isArray(parsed.translations)) {
            return NextResponse.json({ ok: true, translations: parsed.translations });
          }
        }
      } catch {
        // fallback to Gemini
      }
    }

    if (geminiKey) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                responseMimeType: 'application/json',
                temperature: 0.2
              }
            })
          }
        );
        if (res.ok) {
          const data = await res.json();
          const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (txt) {
            const parsed = JSON.parse(txt);
            if (Array.isArray(parsed.translations)) {
              return NextResponse.json({ ok: true, translations: parsed.translations });
            }
          }
        }
      } catch {
        // ignore
      }
    }

    return NextResponse.json({ ok: false, translations: [] });
  } catch (err) {
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 500 });
  }
}

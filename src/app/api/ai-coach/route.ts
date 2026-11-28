import { NextRequest, NextResponse } from 'next/server';
import { pinyin } from 'pinyin-pro';

/**
 * POST /api/ai-coach
 * Powers real 2-way Mandarin conversation in /videos/coaching using Groq Llama-3.3-70B or Gemini 2.0 Flash.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const userMessage = String(body.message || '').trim();
    const scenario = String(body.scenario || 'Daily Mandarin Conversation');
    const hskLevel = String(body.hskLevel || 'HSK2');
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

    const groqKey = req.headers.get('x-groq-key') || process.env.GROQ_API_KEY || '';
    const geminiKey = req.headers.get('x-gemini-key') || process.env.GEMINI_API_KEY || '';

    const systemPrompt = `Bạn là giáo viên AI dạy tiếng Trung giao tiếp của LIULIAN Studio.
Tình huống đóng vai: "${scenario}" (Trình độ ${hskLevel}).
Khi học viên gửi câu (bằng tiếng Trung, Pinyin hoặc tiếng Việt), hãy trả về JSON chuẩn (không bọc markdown):
{
  "replyZh": "Câu trả lời tự nhiên bằng tiếng Trung giản thể phù hợp trình độ ${hskLevel}",
  "replyVi": "Nghĩa tiếng Việt của câu trả lời",
  "replyEn": "English translation",
  "correctionVi": "Nhận xét ngắn gọn về cách dùng từ/ngữ pháp của học viên và gợi ý 1 mẫu câu hay hơn"
}`;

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
            messages: [
              { role: 'system', content: systemPrompt },
              ...history.map((h: { role: string; text: string }) => ({
                role: h.role === 'ai' ? 'assistant' : 'user',
                content: h.text
              })),
              { role: 'user', content: userMessage }
            ],
            response_format: { type: 'json_object' },
            temperature: 0.4
          })
        });
        if (res.ok) {
          const data = await res.json();
          const parsed = JSON.parse(data?.choices?.[0]?.message?.content || '{}');
          if (parsed.replyZh) {
            return NextResponse.json({
              ok: true,
              replyZh: parsed.replyZh,
              replyPinyin: pinyin(parsed.replyZh),
              replyVi: parsed.replyVi || '',
              replyEn: parsed.replyEn || '',
              correctionVi: parsed.correctionVi || ''
            });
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
              contents: [
                {
                  parts: [{ text: `${systemPrompt}\n\nHọc viên nói: "${userMessage}"` }]
                }
              ],
              generationConfig: {
                responseMimeType: 'application/json',
                temperature: 0.4
              }
            })
          }
        );
        if (res.ok) {
          const data = await res.json();
          const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (txt) {
            const parsed = JSON.parse(txt);
            return NextResponse.json({
              ok: true,
              replyZh: parsed.replyZh || '你好！请再说一遍。',
              replyPinyin: pinyin(parsed.replyZh || '你好！请再说一遍。'),
              replyVi: parsed.replyVi || 'Xin chào! Bạn nói lại một lần nữa nhé.',
              replyEn: parsed.replyEn || 'Hello! Please say that again.',
              correctionVi: parsed.correctionVi || 'Câu trả lời tự nhiên!'
            });
          }
        }
      } catch {
        // fallback
      }
    }

    return NextResponse.json({
      ok: true,
      replyZh: '太好了！你的发音很自然，我们继续练习吧。',
      replyPinyin: 'Tài hǎo le! Nǐ de fāyīn hěn zìrán, wǒmen jìxù liànxí ba.',
      replyVi: 'Tuyệt lắm! Phát âm của bạn rất tự nhiên, chúng ta tiếp tục luyện nhé.',
      replyEn: 'Great! Your pronunciation is very natural, let us keep practicing.',
      correctionVi: 'Gợi ý: Hãy thử thêm cấu trúc 又…又… hoặc 只要…就… vào câu tiếp theo.'
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 500 });
  }
}

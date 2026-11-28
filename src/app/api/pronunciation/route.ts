import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/pronunciation
 * Bridges client audio PCM/WAV to Azure Cognitive Services Speech Pronunciation Assessment (zh-CN)
 * when an Azure key is provided via env or header.
 */
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const referenceText = String(formData.get('referenceText') || '').trim();
    const audioFile = formData.get('audio') as Blob | null;
    const headerKey = req.headers.get('x-azure-key') || process.env.AZURE_SPEECH_KEY || '';
    const headerRegion =
      req.headers.get('x-azure-region') || process.env.AZURE_SPEECH_REGION || 'eastasia';

    if (!headerKey || !audioFile || !referenceText) {
      return NextResponse.json(
        {
          mode: 'client-dsp-fallback',
          message:
            'No Azure Speech API key provided; using client-side Pitch Contour DTW + Tone Sandhi scorer.'
        },
        { status: 200 }
      );
    }

    const pronAssessmentParams = {
      ReferenceText: referenceText,
      GradingSystem: 'HundredMark',
      Granularity: 'Phoneme',
      Dimension: 'Comprehensive',
      EnableMiscue: 'True',
      EnableProsodyAssessment: 'True'
    };

    const pronHeaderBase64 = Buffer.from(JSON.stringify(pronAssessmentParams), 'utf-8').toString(
      'base64'
    );

    const endpoint = `https://${headerRegion}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=zh-CN&format=detailed`;
    const audioBuffer = Buffer.from(await audioFile.arrayBuffer());

    const azureRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': headerKey,
        'Content-Type': audioFile.type || 'audio/wav',
        Accept: 'application/json',
        'Pronunciation-Assessment': pronHeaderBase64
      },
      body: audioBuffer
    });

    if (!azureRes.ok) {
      return NextResponse.json(
        {
          mode: 'client-dsp-fallback',
          error: `Azure returned ${azureRes.status}`
        },
        { status: 200 }
      );
    }

    const azureJson = await azureRes.json();
    return NextResponse.json({
      mode: 'azure-gop-hybrid',
      azureResult: azureJson
    });
  } catch (err) {
    return NextResponse.json(
      {
        mode: 'client-dsp-fallback',
        error: (err as Error).message
      },
      { status: 200 }
    );
  }
}

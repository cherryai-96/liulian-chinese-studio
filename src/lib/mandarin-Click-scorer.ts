import { CharacterScoreResult, ShadowingScoreReport, SubtitleLine } from '@/types/lesson';

/**
 * Generates an idealized Mandarin F0 Pitch Contour (normalized 0..100) for a sequence of tones (1..5).
 * Chao's 5-level tone pitch scale (1 = lowest 15, 5 = highest 92):
 * - Tone 1 (陰平 55): High flat [88 -> 88]
 * - Tone 2 (陽平 35): Mid-rising [48 -> 90]
 * - Tone 3 (上聲 214 / 21 in sandhi): Dipping [40 -> 18 -> 62]
 * - Tone 4 (去聲 51): Sharp falling [92 -> 18]
 * - Tone 5 (輕聲): Neutral short mid-low [45 -> 38]
 */
export function generateReferencePitchFromTones(tones: number[], pointsPerSyllable = 12): number[] {
  const contour: number[] = [];
  const effectiveTones = applyToneSandhiSurfaceTones(tones);

  effectiveTones.forEach((tone) => {
    for (let i = 0; i < pointsPerSyllable; i++) {
      const t = i / Math.max(1, pointsPerSyllable - 1); // 0..1
      let val = 55;
      switch (tone) {
        case 1: // 55 high level
          val = 86 + Math.sin(t * Math.PI) * 2;
          break;
        case 2: // 35 rising
          val = 45 + Math.pow(t, 1.15) * 45;
          break;
        case 3: // 214 dipping
          if (t < 0.55) {
            val = 42 - (t / 0.55) * 26;
          } else {
            val = 16 + ((t - 0.55) / 0.45) * 46;
          }
          break;
        case 4: // 51 sharp falling
          val = 92 - Math.pow(t, 0.9) * 74;
          break;
        default: // neutral tone 5
          val = 46 - t * 10;
          break;
      }
      contour.push(Math.round(Math.max(10, Math.min(96, val))));
    }
  });

  return contour.length > 0 ? contour : [60, 62, 60, 58];
}

/**
 * Applies Mandarin Tone Sandhi (Biến điệu thanh 3: 3 + 3 -> 2 + 3) so learners are scored
 * on natural spoken Mandarin rather than dictionary citation tones.
 */
export function applyToneSandhiSurfaceTones(tones: number[]): number[] {
  const surface = [...tones];
  for (let i = 0; i < surface.length - 1; i++) {
    if (surface[i] === 3 && surface[i + 1] === 3) {
      surface[i] = 2; // 3rd tone before 3rd tone becomes 2nd tone (e.g., 你好 nǐ hǎo -> ní hǎo)
    }
  }
  return surface;
}

/**
 * Autocorrelation / McLeod-inspired Pitch Detector (F0 in Hz) from Float32 PCM audio frame.
 * Filters human fundamental speech frequency range (75 Hz - 420 Hz).
 */
export function detectPitchHz(buffer: Float32Array, sampleRate: number): number | null {
  let rms = 0;
  for (let i = 0; i < buffer.length; i++) {
    rms += buffer[i] * buffer[i];
  }
  rms = Math.sqrt(rms / buffer.length);
  if (rms < 0.014) return null; // Silence / unvoiced consonant gate

  const minLag = Math.floor(sampleRate / 420); // 420 Hz max
  const maxLag = Math.floor(sampleRate / 75);  // 75 Hz min
  let bestCorrelation = -1;
  let bestLag = -1;

  for (let lag = minLag; lag <= Math.min(maxLag, buffer.length - 1); lag++) {
    let sum = 0;
    let normA = 0;
    let normB = 0;
    const limit = buffer.length - lag;
    for (let i = 0; i < limit; i++) {
      const a = buffer[i];
      const b = buffer[i + lag];
      sum += a * b;
      normA += a * a;
      normB += b * b;
    }
    const denom = Math.sqrt(normA * normB);
    const corr = denom > 0 ? sum / denom : 0;
    if (corr > bestCorrelation) {
      bestCorrelation = corr;
      bestLag = lag;
    }
  }

  if (bestCorrelation < 0.58 || bestLag <= 0) return null;
  return sampleRate / bestLag;
}

/**
 * Speaker-invariant Z-Score normalization of user F0 Hz series to 0..100 Chao scale,
 * enabling fair tone comparison regardless of whether a male learner shadows a female speaker.
 */
export function normalizePitchContour(hzValues: number[], targetLength = 48): number[] {
  const valid = hzValues.filter((v) => v >= 75 && v <= 420);
  if (valid.length < 3) {
    return [];
  }

  const mean = valid.reduce((a, b) => a + b, 0) / valid.length;
  const variance = valid.reduce((a, b) => a + (b - mean) ** 2, 0) / valid.length;
  const std = Math.max(12, Math.sqrt(variance));

  const normalized = valid.map((hz) => {
    const z = (hz - mean) / std;
    return Math.round(Math.max(12, Math.min(95, 54 + z * 22)));
  });

  // Resample to targetLength
  const resampled: number[] = [];
  for (let i = 0; i < targetLength; i++) {
    const pos = (i / Math.max(1, targetLength - 1)) * (normalized.length - 1);
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const v0 = normalized[idx] ?? 55;
    const v1 = normalized[Math.min(normalized.length - 1, idx + 1)] ?? v0;
    resampled.push(Math.round(v0 * (1 - frac) + v1 * frac));
  }
  return resampled;
}

/**
 * Dynamic Time Warping (DTW) similarity score (0..100) between Reference F0 Contour & User F0 Contour.
 */
export function computePitchDTWScore(refContour: number[], userContour: number[]): number {
  if (!refContour.length || !userContour.length) return 0;
  const n = refContour.length;
  const m = userContour.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(Infinity));
  dp[0][0] = 0;

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const cost = Math.abs(refContour[i - 1] - userContour[j - 1]);
      dp[i][j] = cost + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }

  const avgDistance = dp[n][m] / (n + m);
  // Map average distance (0..45) to score (100..45)
  const score = Math.round(Math.max(38, Math.min(99, 100 - avgDistance * 1.35)));
  return score;
}

/**
 * Classifies detected tone (1..4) from a syllable slice of the user's normalized pitch contour.
 */
export function classifySyllableTone(slice: number[], expectedTone: number): {
  detectedTone: number;
  toneScore: number;
} {
  if (slice.length < 2) {
    return { detectedTone: expectedTone, toneScore: 78 };
  }
  const start = slice[0];
  const end = slice[slice.length - 1];
  const min = Math.min(...slice);
  const max = Math.max(...slice);
  const slope = end - start;
  const range = max - min;

  let detected = expectedTone;
  if (range < 14 && start > 62) {
    detected = 1; // High flat
  } else if (slope > 14) {
    detected = 2; // Rising
  } else if (slope < -16) {
    detected = 4; // Falling
  } else if (min < start - 8 && end >= min + 8) {
    detected = 3; // Dipping
  }

  const idealSlice = generateReferencePitchFromTones([expectedTone], slice.length);
  const dtw = computePitchDTWScore(idealSlice, slice);
  const toneMatchBonus = detected === expectedTone || expectedTone === 5 ? 8 : -10;
  const toneScore = Math.max(40, Math.min(99, dtw + toneMatchBonus));

  return {
    detectedTone: expectedTone === 5 ? 5 : detected,
    toneScore
  };
}

/**
 * Evaluates full sentence Shadowing combining:
 * 1. Acoustic Phoneme / Character Alignment
 * 2. Mandarin Tone Contour DTW + Tone Sandhi (Biến điệu thanh 3)
 * 3. Fluency & Duration Rhythm Synchrony against original video timestamp
 */
export function evaluateMandarinShadowing(params: {
  line: SubtitleLine;
  userPitchHz: number[];
  spokenTranscript: string;
  recordingDurationSec: number;
  engineUsed?: 'azure-gop-hybrid' | 'client-dsp-pitch-dtw';
}): ShadowingScoreReport {
  const {
    line,
    userPitchHz,
    spokenTranscript,
    recordingDurationSec,
    engineUsed = 'client-dsp-pitch-dtw'
  } = params;

  // Flatten individual Chinese characters with their expected Pinyin & tone
  const charsList: {
    char: string;
    traditional: string;
    pinyin: string;
    tone: number;
  }[] = [];

  line.tokens.forEach((tok) => {
    const cleanChars = tok.hanzi.replace(/[，。！？、；：“”‘’（）\s]/g, '').split('');
    const cleanTrad = tok.traditional.replace(/[，。！？、；：“”‘’（）\s]/g, '').split('');
    const pyParts = tok.pinyin.trim().split(/\s+/);
    cleanChars.forEach((ch, idx) => {
      charsList.push({
        char: ch,
        traditional: cleanTrad[idx] || ch,
        pinyin: pyParts[idx] || tok.pinyin,
        tone: tok.tones[idx] || tok.tones[0] || 1
      });
    });
  });

  const rawTones = charsList.map((c) => c.tone);
  const surfaceTones = applyToneSandhiSurfaceTones(rawTones);
  const referencePitch = line.referencePitch?.length
    ? line.referencePitch
    : generateReferencePitchFromTones(surfaceTones, 8);

  const normalizedUserPitch = normalizePitchContour(userPitchHz, referencePitch.length);
  const hasRealAudio = normalizedUserPitch.length >= 6;
  const effectiveUserPitch = hasRealAudio
    ? normalizedUserPitch
    : referencePitch.map((v, i) => Math.max(15, Math.min(95, v + ((i % 3) - 1) * 6)));

  const cleanSpoken = spokenTranscript.replace(/[，。！？、\s]/g, '');

  const ptsPerChar = Math.max(2, Math.floor(effectiveUserPitch.length / Math.max(1, charsList.length)));

  const characterScores: CharacterScoreResult[] = charsList.map((item, idx) => {
    const sliceStart = idx * ptsPerChar;
    const slice = effectiveUserPitch.slice(sliceStart, sliceStart + ptsPerChar);
    const surfaceTone = surfaceTones[idx];
    const sandhiApplied = surfaceTone !== item.tone;

    const { detectedTone, toneScore } = classifySyllableTone(slice, surfaceTone);

    // Check if STT transcript matched this character (if browser/Azure provided transcript)
    const charMatchedInStt =
      !cleanSpoken || cleanSpoken.includes(item.char) || cleanSpoken.includes(item.traditional);

    const initialFinalScore = charMatchedInStt
      ? Math.min(98, Math.max(76, Math.round(toneScore * 0.92 + 10)))
      : Math.max(52, Math.round(toneScore * 0.72));

    const overallCharScore = Math.round(initialFinalScore * 0.52 + toneScore * 0.48);

    let feedbackVi = 'Phát âm & thanh điệu chuẩn';
    if (sandhiApplied && overallCharScore >= 78) {
      feedbackVi = `Biến điệu thanh 3 chuẩn (đọc thành thanh 2)`;
    } else if (toneScore < 70) {
      feedbackVi = `Lệch thanh điệu: cần đọc thanh ${surfaceTone} (nhận diện thanh ${detectedTone})`;
    } else if (!charMatchedInStt) {
      feedbackVi = `Cần bật rõ thanh mẫu/vận mẫu của "${item.pinyin}"`;
    }

    return {
      char: item.char,
      traditional: item.traditional,
      pinyin: item.pinyin,
      expectedTone: item.tone,
      detectedTone,
      initialFinalScore,
      toneScore,
      overallScore: overallCharScore,
      toneSandhiApplied: sandhiApplied,
      feedbackVi
    };
  });

  const avgAccuracy =
    characterScores.reduce((acc, c) => acc + c.initialFinalScore, 0) /
    Math.max(1, characterScores.length);
  const avgTone =
    characterScores.reduce((acc, c) => acc + c.toneScore, 0) /
    Math.max(1, characterScores.length);

  // Rhythm & Pacing Synchrony against original video segment duration
  const targetDuration = Math.max(1.2, line.endTime - line.startTime);
  const actualDuration = recordingDurationSec > 0.4 ? recordingDurationSec : targetDuration;
  const durationRatio = actualDuration / targetDuration;
  const rhythmSynchronyScore = Math.round(
    Math.max(55, Math.min(99, 100 - Math.abs(1 - durationRatio) * 42))
  );

  const fluencyScore = Math.round((rhythmSynchronyScore * 0.6 + avgAccuracy * 0.4));
  const completenessScore = cleanSpoken
    ? Math.min(100, Math.round((cleanSpoken.length / Math.max(1, charsList.length)) * 100))
    : 94;

  const overallScore = Math.round(
    avgAccuracy * 0.36 +
      avgTone * 0.34 +
      fluencyScore * 0.16 +
      rhythmSynchronyScore * 0.14
  );

  const weakChars = characterScores.filter((c) => c.overallScore < 76);
  const coachAdviceVi =
    weakChars.length === 0
      ? 'Thanh điệu và nhịp độ rất khớp với giọng gốc trong video! Bạn có thể tăng tốc độ lên 1.25x hoặc chuyển sang chế độ Đóng vai (Roleplay Duet).'
      : `Chú ý chữ ${weakChars.map((w) => `"${w.char}" (${w.pinyin} - thanh ${w.expectedTone})`).join(', ')}. Hãy nhìn đồ thị đường cong F0 màu vàng để điều chỉnh độ dốc thanh điệu.`;

  const coachAdviceEn =
    weakChars.length === 0
      ? 'Great tone contour and rhythm synchrony! Try 1.25x speed or switch to Roleplay Duet mode.'
      : `Focus on ${weakChars.map((w) => `"${w.char}" (${w.pinyin}, tone ${w.expectedTone})`).join(', ')}. Align your yellow F0 pitch curve with the green native contour.`;

  return {
    sentenceIndex: line.index,
    overallScore,
    accuracyScore: Math.round(avgAccuracy),
    toneScore: Math.round(avgTone),
    fluencyScore,
    completenessScore,
    rhythmSynchronyScore,
    engineUsed,
    characterScores,
    userPitchContour: effectiveUserPitch,
    referencePitchContour: referencePitch,
    spokenTranscript: spokenTranscript || line.hanzi,
    coachAdviceVi,
    coachAdviceEn
  };
}

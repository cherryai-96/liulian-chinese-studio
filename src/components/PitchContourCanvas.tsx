'use client';

import React, { useEffect, useRef } from 'react';

interface PitchContourCanvasProps {
  referenceContour: number[];
  userContour: number[];
  isRecording: boolean;
  livePitchHz: number | null;
  height?: number;
}

export function PitchContourCanvas({
  referenceContour,
  userContour,
  isRecording,
  livePitchHz,
  height = 140
}: PitchContourCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, width, h);

    // Draw Chao 5-Level Tone Grid Lines (55 High -> 11 Low)
    const levels = [
      { label: '5 (Cao - 阴平)', yRatio: 0.14 },
      { label: '4', yRatio: 0.32 },
      { label: '3 (Trung)', yRatio: 0.5 },
      { label: '2', yRatio: 0.68 },
      { label: '1 (Thấp - 上声 đáy)', yRatio: 0.86 }
    ];

    ctx.strokeStyle = 'rgba(125, 155, 58, 0.18)';
    ctx.lineWidth = 1;
    ctx.font = '10px Inter, sans-serif';
    ctx.fillStyle = 'rgba(125, 155, 58, 0.75)';

    levels.forEach((lvl) => {
      const y = h * lvl.yRatio;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
      ctx.fillText(lvl.label, 8, y - 3);
    });

    // Helper to draw smooth cubic curve from normalized 0..100 contour array
    const drawCurve = (points: number[], strokeColor: string, fillAlpha?: string, dashed = false) => {
      if (!points || points.length < 2) return;
      ctx.save();
      ctx.beginPath();
      if (dashed) {
        ctx.setLineDash([5, 4]);
      }
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const stepX = (width - 36) / Math.max(1, points.length - 1);

      points.forEach((val, idx) => {
        const x = 18 + idx * stepX;
        const clamped = Math.max(10, Math.min(96, val));
        const y = h - (clamped / 100) * (h - 20) - 10;
        if (idx === 0) {
          ctx.moveTo(x, y);
        } else {
          const prevX = 18 + (idx - 1) * stepX;
          const prevVal = Math.max(10, Math.min(96, points[idx - 1]));
          const prevY = h - (prevVal / 100) * (h - 20) - 10;
          const midX = (prevX + x) / 2;
          ctx.quadraticCurveTo(prevX, prevY, midX, (prevY + y) / 2);
          if (idx === points.length - 1) {
            ctx.lineTo(x, y);
          }
        }
      });
      ctx.stroke();

      if (fillAlpha) {
        ctx.lineTo(width - 18, h);
        ctx.lineTo(18, h);
        ctx.closePath();
        ctx.fillStyle = fillAlpha;
        ctx.fill();
      }
      ctx.restore();
    };

    // 1. Draw Native Reference Pitch Contour (Durian Emerald Green)
    drawCurve(referenceContour, '#6D8C2B', 'rgba(109, 140, 43, 0.10)', false);

    // 2. Draw User Recorded / Live Pitch Contour (Musang King Golden Amber)
    if (userContour && userContour.length >= 2) {
      drawCurve(userContour, '#F59E0B', 'rgba(245, 158, 11, 0.14)', false);
    }
  }, [referenceContour, userContour, isRecording, livePitchHz]);

  return (
    <div className="relative rounded-2xl bg-white dark:bg-zinc-900 border border-durian-200 dark:border-zinc-800 p-3 shadow-inner">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 text-[11px]">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-bold text-durian-700 dark:text-durian-300">
            <span className="w-3 h-1.5 rounded-full bg-durian-600 inline-block" />
            Đường cong thanh điệu mẫu F0 (Video gốc)
          </span>
          <span className="inline-flex items-center gap-1.5 font-bold text-amber-600 dark:text-musang-400">
            <span className="w-3 h-1.5 rounded-full bg-musang-500 inline-block" />
            Giọng của bạn (Chao 5-Level Pitch DTW)
          </span>
        </div>
        {isRecording && (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-bold animate-pulse">
            <span className="w-2 h-2 rounded-full bg-rose-600" />
            {livePitchHz ? `F0: ${Math.round(livePitchHz)} Hz` : 'Đang thu âm & tách F0 (60fps)...'}
          </span>
        )}
      </div>

      <canvas
        ref={canvasRef}
        width={680}
        height={height}
        className="w-full h-[125px] rounded-xl bg-durian-50/50 dark:bg-zinc-950/60"
      />
    </div>
  );
}

'use client';

import React, { useEffect, useRef } from 'react';

interface YouTubeSyncedPlayerProps {
  youtubeId: string;
  seekTargetSec: number | null;
  playbackSpeed: number;
  isMuted: boolean;
  onTimeUpdate: (currentSec: number) => void;
  onPlayStateChange: (playing: boolean) => void;
  pauseTrigger: number;
  playTrigger?: number;
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function YouTubeSyncedPlayer({
  youtubeId,
  seekTargetSec,
  playbackSpeed,
  isMuted,
  onTimeUpdate,
  onPlayStateChange,
  pauseTrigger,
  playTrigger = 0
}: YouTubeSyncedPlayerProps) {
  const containerId = `yt-player-${youtubeId}`;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const playerRef = useRef<any>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);
  const onTimeUpdateRef = useRef(onTimeUpdate);
  const onPlayStateChangeRef = useRef(onPlayStateChange);

  useEffect(() => {
    onTimeUpdateRef.current = onTimeUpdate;
    onPlayStateChangeRef.current = onPlayStateChange;
  }, [onTimeUpdate, onPlayStateChange]);

  useEffect(() => {
    let isMounted = true;

    const initPlayer = () => {
      if (!isMounted || !window.YT || !window.YT.Player) return;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
      }

      playerRef.current = new window.YT.Player(containerId, {
        videoId: youtubeId,
        playerVars: {
          autoplay: 0,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          cc_load_policy: 0,
          iv_load_policy: 3,
          playsinline: 1,
          fs: 0, // Prevent iOS Safari native fullscreen from covering live karaoke subtitles
          enablejsapi: 1,
          origin: typeof window !== 'undefined' ? window.location.origin : undefined
        },
        events: {
          onReady: () => {
            if (!isMounted) return;
            pollRef.current = setInterval(() => {
              if (
                playerRef.current &&
                typeof playerRef.current.getCurrentTime === 'function'
              ) {
                const t = Number(playerRef.current.getCurrentTime() || 0);
                onTimeUpdateRef.current(t);
              }
            }, 120);
          },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onStateChange: (ev: any) => {
            if (!isMounted) return;
            // YT.PlayerState.PLAYING === 1
            onPlayStateChangeRef.current(ev.data === 1);
          }
        }
      });
    };

    if (typeof window !== 'undefined') {
      if (window.YT && window.YT.Player) {
        initPlayer();
      } else {
        const existingScript = document.getElementById('youtube-iframe-js');
        if (!existingScript) {
          const tag = document.createElement('script');
          tag.id = 'youtube-iframe-js';
          tag.src = 'https://www.youtube.com/iframe_api';
          document.body.appendChild(tag);
        }
        window.onYouTubeIframeAPIReady = () => {
          initPlayer();
        };
      }
    }

    return () => {
      isMounted = false;
      if (pollRef.current) clearInterval(pollRef.current);
      if (playerRef.current && typeof playerRef.current.destroy === 'function') {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [youtubeId]);

  useEffect(() => {
    if (
      seekTargetSec !== null &&
      playerRef.current &&
      typeof playerRef.current.seekTo === 'function'
    ) {
      playerRef.current.seekTo(seekTargetSec, true);
      playerRef.current.playVideo?.();
    }
  }, [seekTargetSec]);

  useEffect(() => {
    if (
      playerRef.current &&
      typeof playerRef.current.setPlaybackRate === 'function'
    ) {
      playerRef.current.setPlaybackRate(playbackSpeed);
    }
  }, [playbackSpeed]);

  useEffect(() => {
    if (!playerRef.current) return;
    if (isMuted) {
      playerRef.current.mute?.();
    } else {
      playerRef.current.unMute?.();
    }
  }, [isMuted]);

  useEffect(() => {
    if (pauseTrigger > 0 && playerRef.current) {
      playerRef.current.pauseVideo?.();
    }
  }, [pauseTrigger]);

  useEffect(() => {
    if (playTrigger > 0 && playerRef.current) {
      playerRef.current.playVideo?.();
    }
  }, [playTrigger]);

  return (
    <div className="w-full h-full aspect-video bg-black">
      <div id={containerId} className="w-full h-full" />
    </div>
  );
}

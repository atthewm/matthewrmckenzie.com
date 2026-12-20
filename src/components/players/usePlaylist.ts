import { useCallback, useEffect, useRef, useState } from "react";
import { youtubeConfig } from "@/config/playlists";

interface Player {
  playVideo(): void;
  pauseVideo(): void;
  getCurrentTime(): number;
  getDuration(): number;
  loadVideoById(id: string): void;
  destroy(): void;
}

declare global {
  interface Window {
    YT: { Player: new (el: HTMLElement, options: Record<string, unknown>) => Player };
    onYouTubeIframeAPIReady?: () => void;
  }
}

const tracks = youtubeConfig.manualTracks;
const waiting = new Set<() => void>();
let loading = false;

// A window can close before the API loads or reopen after it is ready.
export function whenReady(start: () => void) {
  if (window.YT?.Player) {
    start();
    return () => {};
  }
  waiting.add(start);
  if (!loading) {
    loading = true;
    const previous = window.onYouTubeIframeAPIReady;
    const release = () => {
      loading = false;
      if (previous) window.onYouTubeIframeAPIReady = previous;
      else delete window.onYouTubeIframeAPIReady;
    };
    window.onYouTubeIframeAPIReady = () => {
      release();
      for (const init of waiting) init();
      waiting.clear();
      previous?.();
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = release;
    document.head.appendChild(script);
  }
  return () => { waiting.delete(start); };
}

export function usePlaylist(id: string) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<Player | null>(null);
  const selected = useRef(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);

  const loadTrack = useCallback((index: number) => {
    if (!playerRef.current || !tracks[index]) return;
    // The API keeps its first callback for the lifetime of the player.
    selected.current = index;
    setCurrentIndex(index);
    setElapsed(0);
    playerRef.current.loadVideoById(tracks[index].videoId);
  }, []);
  const nextTrack = useCallback(() => loadTrack((selected.current + 1) % tracks.length), [loadTrack]);
  const prevTrack = () => loadTrack((selected.current + tracks.length - 1) % tracks.length);
  const playPause = () => {
    if (isPlaying) playerRef.current?.pauseVideo();
    else playerRef.current?.playVideo();
  };

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    let closed = false;
    const sample = () => {
      const player = playerRef.current;
      if (!player || closed) return;
      setElapsed(Math.floor(player.getCurrentTime()));
      setDuration(Math.floor(player.getDuration()));
    };
    const unsubscribe = whenReady(() => {
      if (!containerRef.current || closed) return;
      const element = document.createElement("div");
      element.id = id;
      containerRef.current.appendChild(element);
      playerRef.current = new window.YT.Player(element, {
        height: "1",
        width: "1",
        videoId: tracks[selected.current]?.videoId || "",
        playerVars: { autoplay: 0, controls: 0, modestbranding: 1, rel: 0 },
        events: {
          onReady: sample,
          onStateChange: ({ data }: { data: number }) => {
            if (closed || ![0, 1, 2].includes(data)) return;
            clearInterval(timer);
            setIsPlaying(data === 1);
            if (data === 1) timer = setInterval(sample, 500);
            if (data === 0) nextTrack();
          },
        },
      });
    });
    return () => {
      closed = true;
      unsubscribe();
      clearInterval(timer);
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, [id, nextTrack]);

  return { tracks, currentIndex, isPlaying, elapsed, duration, containerRef, playPause, nextTrack, prevTrack, loadTrack };
}

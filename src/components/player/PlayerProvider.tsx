"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { nextIndex, prevIndex } from "./queue";

export type PlayableTrack = {
  id: string;
  title: string;
  durationSeconds: number | null;
  getUrl: () => Promise<string>;
};

type Player = {
  current: PlayableTrack | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  error: string | null;
  playQueue: (tracks: PlayableTrack[], startIndex: number) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (sec: number) => void;
};

const PlayerContext = createContext<Player | null>(null);

export function usePlayer(): Player {
  const player = useContext(PlayerContext);
  if (!player) throw new Error("usePlayer precisa de um PlayerProvider");
  return player;
}

const PLAY_ERROR = "Não foi possível tocar esta faixa.";

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [queue, setQueue] = useState<PlayableTrack[]>([]);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  // Uma nova URL por faixa quando a atual falha (ex.: link expirado), retomando do mesmo ponto.
  const retried = useRef(false);
  const pendingSeek = useRef<number | null>(null);
  const current = queue[index] ?? null;

  const load = useCallback(async (track: PlayableTrack, resumeAt: number | null) => {
    const el = audio.current;
    if (!el) return;
    setError(null);
    let url: string;
    try {
      url = await track.getUrl();
    } catch {
      setError(PLAY_ERROR);
      return;
    }
    pendingSeek.current = resumeAt;
    el.src = url;
    // Falhas ao carregar o áudio chegam pelo evento "error" (que tenta uma URL nova);
    // aqui só importa o navegador bloquear o play.
    el.play().then(
      () => setError(null),
      (e: Error) => e.name === "NotAllowedError" && setError(PLAY_ERROR),
    );
  }, []);

  const playAt = useCallback(
    (tracks: PlayableTrack[], i: number) => {
      retried.current = false;
      setIndex(i);
      setCurrentTime(0);
      setDuration(tracks[i]?.durationSeconds ?? 0);
      if (tracks[i]) load(tracks[i], null);
    },
    [load],
  );

  const playQueue = useCallback(
    (tracks: PlayableTrack[], startIndex: number) => {
      setQueue(tracks);
      playAt(tracks, startIndex);
    },
    [playAt],
  );

  const next = useCallback(() => {
    const i = nextIndex(queue.length, index);
    if (i !== null) playAt(queue, i);
  }, [queue, index, playAt]);

  const prev = useCallback(() => {
    const el = audio.current;
    const i = prevIndex(queue.length, index, el?.currentTime ?? 0);
    if (i === index && el) el.currentTime = 0;
    else playAt(queue, i);
  }, [queue, index, playAt]);

  const toggle = useCallback(() => {
    const el = audio.current;
    if (!el || !current) return;
    if (el.paused) el.play().catch(() => setError(PLAY_ERROR));
    else el.pause();
  }, [current]);

  const seek = useCallback((sec: number) => {
    if (audio.current) audio.current.currentTime = sec;
  }, []);

  const onError = useCallback(() => {
    if (!current) return;
    if (retried.current) {
      setError(PLAY_ERROR);
      return;
    }
    retried.current = true;
    load(current, audio.current?.currentTime || null);
  }, [current, load]);

  // Controles na tela de bloqueio e nos fones (Media Session API).
  useEffect(() => {
    if (!("mediaSession" in navigator) || !current) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: current.title, artist: "Demos" });
    const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
      ["play", () => audio.current?.play()],
      ["pause", () => audio.current?.pause()],
      ["nexttrack", next],
      ["previoustrack", prev],
      ["seekto", (d) => d.seekTime !== undefined && seek(d.seekTime)],
    ];
    for (const [action, handler] of handlers) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Ação não suportada neste navegador.
      }
    }
  }, [current, next, prev, seek]);

  const value: Player = { current, isPlaying, currentTime, duration, error, playQueue, toggle, next, prev, seek };

  return (
    <PlayerContext value={value}>
      {children}
      <audio
        ref={audio}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={next}
        onError={onError}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          if (Number.isFinite(el.duration)) setDuration(el.duration);
          if (pendingSeek.current !== null) {
            el.currentTime = pendingSeek.current;
            pendingSeek.current = null;
          }
        }}
      />
    </PlayerContext>
  );
}

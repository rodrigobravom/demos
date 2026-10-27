"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { nextIndex, prevIndex } from "./queue";

export type PlayableTrack = {
  id: string;
  title: string;
  // Linha de cima da "tela" do player: o projeto da faixa (ou o álbum no link compartilhado).
  subtitle?: string;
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

type StartOptions = { auto: boolean; retryAt?: number };

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [queue, setQueue] = useState<PlayableTrack[]>([]);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Estado lido pelos eventos do <audio>, que não podem depender de closures antigas.
  const queueRef = useRef<PlayableTrack[]>([]);
  const indexRef = useRef(0);
  const autoRef = useRef(false); // true quando a faixa entrou sozinha (fim da anterior)
  const retried = useRef(false); // já pediu uma URL nova para esta faixa
  const loadSeq = useRef(0); // ignora carregamentos que terminaram depois de outro começar
  const pendingSeek = useRef<number | null>(null);
  const startRef = useRef<(i: number, opts: StartOptions) => void>(() => {});
  const current = queue[index] ?? null;

  // A faixa atual não toca: na reprodução automática pula para a próxima; senão avisa.
  const fail = useCallback(() => {
    const i = nextIndex(queueRef.current.length, indexRef.current);
    if (autoRef.current && i !== null) startRef.current(i, { auto: true });
    else setError(PLAY_ERROR);
  }, []);

  const start = useCallback(
    async (i: number, opts: StartOptions) => {
      const el = audio.current;
      const track = queueRef.current[i];
      if (!el || !track) return;
      const seq = ++loadSeq.current;
      const isRetry = opts.retryAt !== undefined;
      indexRef.current = i;
      autoRef.current = opts.auto;
      if (!isRetry) retried.current = false;
      setIndex(i);
      setError(null);
      if (!isRetry) {
        setCurrentTime(0);
        setDuration(track.durationSeconds ?? 0);
      }

      // Para o áudio anterior antes de buscar o próximo, para não tocar uma faixa com o nome de outra.
      el.pause();
      el.removeAttribute("src");
      el.load();

      let url: string;
      try {
        url = await track.getUrl();
      } catch {
        if (seq === loadSeq.current) fail();
        return;
      }
      if (seq !== loadSeq.current) return;
      pendingSeek.current = opts.retryAt ?? null;
      el.src = url;
      // Falhas ao carregar o áudio chegam pelo evento "error"; aqui só importa o navegador bloquear o play.
      el.play().then(
        () => setError(null),
        (e: Error) => e.name === "NotAllowedError" && setError(PLAY_ERROR),
      );
    },
    [fail],
  );
  useEffect(() => {
    startRef.current = start;
  }, [start]);

  const playQueue = useCallback(
    (tracks: PlayableTrack[], startIndex: number) => {
      queueRef.current = tracks;
      setQueue(tracks);
      start(startIndex, { auto: false });
    },
    [start],
  );

  const next = useCallback(() => {
    const i = nextIndex(queueRef.current.length, indexRef.current);
    if (i !== null) start(i, { auto: false });
  }, [start]);

  const prev = useCallback(() => {
    const el = audio.current;
    const i = prevIndex(queueRef.current.length, indexRef.current, el?.currentTime ?? 0);
    if (i === indexRef.current && el) el.currentTime = 0;
    else start(i, { auto: false });
  }, [start]);

  const toggle = useCallback(() => {
    const el = audio.current;
    if (!el || !current) return;
    if (el.paused) el.play().catch(() => setError(PLAY_ERROR));
    else el.pause();
  }, [current]);

  const seek = useCallback((sec: number) => {
    if (audio.current) audio.current.currentTime = sec;
  }, []);

  const onEnded = useCallback(() => {
    const i = nextIndex(queueRef.current.length, indexRef.current);
    if (i !== null) start(i, { auto: true });
  }, [start]);

  // Erro ao carregar o áudio (ex.: URL expirada): pede uma URL nova uma vez e retoma do mesmo ponto.
  const onError = useCallback(() => {
    const el = audio.current;
    if (!el || !el.getAttribute("src")) return;
    if (retried.current) {
      fail();
      return;
    }
    retried.current = true;
    start(indexRef.current, { auto: autoRef.current, retryAt: el.currentTime || 0 });
  }, [fail, start]);

  // Controles na tela de bloqueio e nos fones (Media Session API).
  useEffect(() => {
    if (!("mediaSession" in navigator) || !current) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: current.title, artist: "MyDemos" });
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
        onEnded={onEnded}
        onError={onError}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          if (Number.isFinite(el.duration)) setDuration(el.duration);
          if (pendingSeek.current) el.currentTime = pendingSeek.current;
          pendingSeek.current = null;
        }}
      />
    </PlayerContext>
  );
}

"use client";

import React, { createContext, useContext, useRef, useState, useEffect, useCallback, ReactNode } from "react";
import { PraiseNightSong } from "@/types/supabase";

function isPlayableAudioUrl(url: unknown): url is string {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("/");
}

function getAudioErrorMessage(error: MediaError | null | undefined): string {
  if (!error) return "Could not load audio. Tap Retry to try again.";
  switch (error.code) {
    case MediaError.MEDIA_ERR_NETWORK:
      return "Network issue while loading audio. Tap Retry.";
    case MediaError.MEDIA_ERR_DECODE:
      return "Audio file could not be decoded. Tap Retry.";
    case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
      return "Audio link unavailable or unsupported format.";
    default:
      return "Audio failed to load. Tap Retry.";
  }
}

interface AudioContextType {
  currentSong: PraiseNightSong | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  isLoading: boolean;
  isBuffering: boolean;
  isSlowConnection: boolean;
  hasAudio: boolean;
  hasError: boolean;
  errorMessage: string | null;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  setCurrentSong: (song: PraiseNightSong | null, autoPlay?: boolean) => void;
  togglePlayPause: () => void;
  play: () => void;
  pause: () => void;
  stop: () => void;
  retry: () => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export function AudioProvider({ children }: { children: ReactNode }) {
  const [currentSong, setCurrentSong] = useState<PraiseNightSong | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isSlowConnection, setIsSlowConnection] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shouldAutoPlay, setShouldAutoPlay] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const wantsPlayRef = useRef(false);
  const [isToggling, setIsToggling] = useState(false);

  const AUDIO_STATE_KEY = "loveworld_audio_state";
  const AUDIO_TIME_KEY = "loveworld_audio_time";
  const AUDIO_SONG_KEY = "loveworld_audio_song";

  const playableUrl = isPlayableAudioUrl(currentSong?.audioFile) ? currentSong!.audioFile.trim() : "";
  const hasAudio = Boolean(playableUrl);

  // Surface a calm slow-connection hint if buffering takes longer than 6 seconds
  useEffect(() => {
    if (!isLoading && !isBuffering) {
      setIsSlowConnection(false);
      return;
    }
    const timer = setTimeout(() => {
      setIsSlowConnection(true);
    }, 6000);
    return () => clearTimeout(timer);
  }, [isLoading, isBuffering]);

  const startPlayback = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !playableUrl) return;

    wantsPlayRef.current = true;
    setHasError(false);
    setErrorMessage(null);

    if (audio.src !== playableUrl) {
      audio.src = playableUrl;
      audio.load();
    }

    // Show loading/buffering immediately if enough audio data isn't buffered yet
    if (audio.readyState < 3) {
      setIsBuffering(true);
    }

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        if (err?.name === "AbortError") return;
        wantsPlayRef.current = false;
        setIsPlaying(false);
        setIsLoading(false);
        setIsBuffering(false);
        if (err?.name !== "NotAllowedError") {
          setHasError(true);
          setErrorMessage("Audio failed to start. Tap Retry.");
        }
      });
    }
  }, [playableUrl]);

  const retry = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !playableUrl) return;

    wantsPlayRef.current = true;
    setHasError(false);
    setErrorMessage(null);
    setIsSlowConnection(false);
    setIsLoading(true);
    setIsBuffering(true);

    // Force fresh fetch from CDN on retry
    audio.pause();
    audio.src = playableUrl;
    audio.load();

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        if (err?.name === "AbortError") return;
        wantsPlayRef.current = false;
        setIsPlaying(false);
        setIsLoading(false);
        setIsBuffering(false);
        setHasError(true);
        setErrorMessage("Still unable to load audio. Check your connection and tap Retry.");
      });
    }
  }, [playableUrl]);

  const togglePlayPause = () => {
    if (isToggling) return;

    setIsToggling(true);
    setTimeout(() => setIsToggling(false), 250);

    if (!audioRef.current || !hasAudio) return;

    if (hasError) {
      retry();
      return;
    }

    if (isPlaying || isLoading || isBuffering) {
      wantsPlayRef.current = false;
      audioRef.current.pause();
      setIsPlaying(false);
      setIsLoading(false);
      setIsBuffering(false);
      setIsSlowConnection(false);
    } else {
      startPlayback();
    }
  };

  const play = () => {
    startPlayback();
  };

  const pause = () => {
    wantsPlayRef.current = false;
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsLoading(false);
    setIsBuffering(false);
    setIsSlowConnection(false);
  };

  const stop = () => {
    wantsPlayRef.current = false;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      setIsLoading(false);
      setIsBuffering(false);
      setIsSlowConnection(false);
      setCurrentTime(0);
    }
  };

  const lastUpdateRef = useRef<number>(0);
  const lastSaveRef = useRef<number>(0);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const now = Date.now();
      const newTime = audioRef.current.currentTime;

      if (now - lastUpdateRef.current > 250) {
        setCurrentTime(newTime);
        lastUpdateRef.current = now;
      }

      if (now - lastSaveRef.current > 3000) {
        localStorage.setItem(AUDIO_TIME_KEY, newTime.toString());
        if (currentSong && isPlaying) {
          saveAudioState();
        }
        lastSaveRef.current = now;
      }
    }
  };

  const saveAudioState = () => {
    if (currentSong && isPlaying && currentTime > 5 && isPlayableAudioUrl(currentSong.audioFile)) {
      localStorage.setItem(AUDIO_STATE_KEY, "true");
      localStorage.setItem(
        AUDIO_SONG_KEY,
        JSON.stringify({
          id: currentSong.id,
          title: currentSong.title,
          audioFile: currentSong.audioFile,
          mediaId: (currentSong as any).mediaId,
          duration: duration,
        })
      );
      localStorage.setItem("audio_timestamp", Date.now().toString());
    }
  };

  const restoreAudioState = () => {
    try {
      const savedSong = localStorage.getItem(AUDIO_SONG_KEY);
      const savedState = localStorage.getItem(AUDIO_STATE_KEY);
      const savedTime = localStorage.getItem(AUDIO_TIME_KEY);
      const savedTimestamp = localStorage.getItem("audio_timestamp");

      if (savedSong && savedState === "true") {
        const songData = JSON.parse(savedSong);
        const savedTimeNum = savedTimestamp ? parseInt(savedTimestamp) : 0;
        const now = Date.now();
        const thirtyMinutesAgo = now - 30 * 60 * 1000;

        if (savedTimeNum < thirtyMinutesAgo) {
          clearAudioState();
          return;
        }

        if (isPlayableAudioUrl(songData.audioFile)) {
          setCurrentSong(songData);
          if (savedTime) {
            const time = parseFloat(savedTime);
            if (!isNaN(time) && time > 0 && time < songData.duration) {
              setTimeout(() => {
                if (audioRef.current) {
                  audioRef.current.currentTime = time;
                  setCurrentTime(time);
                }
              }, 1000);
            }
          }
        }
      }
    } catch {
      clearAudioState();
    }
  };

  const clearAudioState = () => {
    localStorage.removeItem(AUDIO_SONG_KEY);
    localStorage.removeItem(AUDIO_STATE_KEY);
    localStorage.removeItem(AUDIO_TIME_KEY);
    localStorage.removeItem("audio_timestamp");
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      if (Number.isFinite(audioRef.current.duration) && audioRef.current.duration > 0) {
        setDuration(audioRef.current.duration);
      }
      setIsLoading(false);
      setHasError(false);
      setErrorMessage(null);
      if (shouldAutoPlay && playableUrl) {
        setShouldAutoPlay(false);
        startPlayback();
      }
    }
  };

  const handleCanPlay = () => {
    if (audioRef.current && Number.isFinite(audioRef.current.duration) && audioRef.current.duration > 0) {
      setDuration(audioRef.current.duration);
    }
    setIsLoading(false);
    setIsBuffering(false);
    setIsSlowConnection(false);
    if (shouldAutoPlay && playableUrl) {
      setShouldAutoPlay(false);
      startPlayback();
    }
  };

  const handleWaiting = () => {
    if (wantsPlayRef.current || isPlaying) {
      setIsBuffering(true);
    }
  };

  const handleStalled = () => {
    if (wantsPlayRef.current || isPlaying) {
      setIsBuffering(true);
    }
  };

  const handlePlaying = () => {
    setIsPlaying(true);
    setIsLoading(false);
    setIsBuffering(false);
    setIsSlowConnection(false);
    setHasError(false);
    setErrorMessage(null);
  };

  const handleEnded = () => {
    wantsPlayRef.current = false;
    setIsPlaying(false);
    setIsLoading(false);
    setIsBuffering(false);
    setIsSlowConnection(false);
    setCurrentTime(0);
    window.dispatchEvent(new CustomEvent("audioEnded", { detail: { song: currentSong } }));
  };

  const handlePlay = () => {
    // Only mark playing once audio actually has data; otherwise keep buffering indicator visible
    if (audioRef.current && audioRef.current.readyState < 3) {
      setIsBuffering(true);
    } else {
      setIsPlaying(true);
    }
  };

  const handlePause = () => {
    wantsPlayRef.current = false;
    setIsPlaying(false);
    setIsLoading(false);
    setIsBuffering(false);
    setIsSlowConnection(false);
  };

  const handleError = () => {
    // Ignore spurious error events fired when src is intentionally cleared
    if (!playableUrl) {
      setIsLoading(false);
      setIsBuffering(false);
      setHasError(false);
      setErrorMessage(null);
      return;
    }
    wantsPlayRef.current = false;
    setIsPlaying(false);
    setIsLoading(false);
    setIsBuffering(false);
    setIsSlowConnection(false);
    setHasError(true);
    setErrorMessage(getAudioErrorMessage(audioRef.current?.error));
  };

  useEffect(() => {
    saveAudioState();
  }, [currentSong, isPlaying]);

  useEffect(() => {
    restoreAudioState();
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playableUrl) {
      try {
        if (audio.src === playableUrl) return;

        setCurrentTime(0);
        setDuration(0);
        setHasError(false);
        setErrorMessage(null);
        setIsSlowConnection(false);
        // Only show active spinner when auto-playing; otherwise load metadata quietly
        setIsLoading(shouldAutoPlay);
        setIsBuffering(shouldAutoPlay);

        audio.src = playableUrl;
        audio.load();
      } catch {
        audio.removeAttribute("src");
        setIsLoading(false);
        setIsBuffering(false);
        setHasError(true);
        setErrorMessage("Audio failed to load. Tap Retry.");
      }
    } else {
      wantsPlayRef.current = false;
      audio.pause();
      audio.removeAttribute("src");
      setCurrentTime(0);
      setDuration(0);
      setIsPlaying(false);
      setIsLoading(false);
      setIsBuffering(false);
      setIsSlowConnection(false);
      setHasError(false);
      setErrorMessage(null);
    }
  }, [playableUrl, currentSong?.id]);

  const setCurrentSongWithAutoPlay = (song: PraiseNightSong | null, autoPlay: boolean = false) => {
    if (currentSong?.id === song?.id && currentSong?.audioFile === song?.audioFile) {
      if (autoPlay && !isPlaying) {
        startPlayback();
      }
      return;
    }

    wantsPlayRef.current = autoPlay;
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      setIsLoading(false);
      setIsBuffering(false);
      setIsSlowConnection(false);
      setCurrentTime(0);
    }

    setShouldAutoPlay(autoPlay);
    setCurrentSong(song);
  };

  const setCurrentTimeManual = (time: number) => {
    if (audioRef.current && duration > 0) {
      const clampedTime = Math.max(0, Math.min(time, duration));
      audioRef.current.currentTime = clampedTime;
      setCurrentTime(clampedTime);
    }
  };

  const setDurationManual = (newDuration: number) => setDuration(newDuration);

  const value: AudioContextType = {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    isLoading,
    isBuffering,
    isSlowConnection,
    hasAudio,
    hasError,
    errorMessage,
    audioRef,
    setCurrentSong: setCurrentSongWithAutoPlay,
    togglePlayPause,
    play,
    pause,
    stop,
    retry,
    setCurrentTime: setCurrentTimeManual,
    setDuration: setDurationManual,
  };

  return (
    <AudioContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onCanPlay={handleCanPlay}
        onWaiting={handleWaiting}
        onStalled={handleStalled}
        onPlaying={handlePlaying}
        onEnded={handleEnded}
        onPlay={handlePlay}
        onPause={handlePause}
        onError={handleError}
        preload="metadata"
      />
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (context === undefined) {
    throw new Error("useAudio must be used within an AudioProvider");
  }
  return context;
}

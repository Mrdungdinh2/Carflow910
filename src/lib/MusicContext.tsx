'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  useSyncExternalStore,
  ReactNode,
} from 'react';
import { useAuth } from '@/lib/AuthContext';

const MUSIC_SRC = '/Happy%20New%20Year.mp3';
const MUTE_STORAGE_KEY = 'carflow_music_muted';
const DEFAULT_VOLUME = 0.35;

interface MusicContextType {
  isPlaying: boolean;
  isMuted: boolean;
  /** Call synchronously inside the login submit handler to unlock audio playback (important for iOS/Safari). */
  unlockOnLoginAttempt: () => void;
  /** Call right after login succeeds to unmute and start the track from the beginning. */
  playAfterLogin: () => void;
  /** Call if login fails or throws so any silently unlocked playback is stopped. */
  cancelLoginAttempt: () => void;
  /** Toggle playback on/off and remember user preference in localStorage. */
  toggleMusic: () => void;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

const muteListeners = new Set<() => void>();

function subscribeMutePreference(callback: () => void) {
  muteListeners.add(callback);
  if (typeof window === 'undefined') {
    return () => {
      muteListeners.delete(callback);
    };
  }
  const handleStorage = (e: StorageEvent) => {
    if (e.key === MUTE_STORAGE_KEY) callback();
  };
  window.addEventListener('storage', handleStorage);
  return () => {
    muteListeners.delete(callback);
    window.removeEventListener('storage', handleStorage);
  };
}

function getSavedMutePreference(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function getServerMutePreference(): boolean {
  return false;
}

function saveMutePreference(muted: boolean) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
    muteListeners.forEach((listener) => listener());
  } catch {
    // Ignore storage errors (e.g. private browsing quota)
  }
}

export function MusicProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const prevUserRef = useRef<typeof user>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const isMuted = useSyncExternalStore(
    subscribeMutePreference,
    getSavedMutePreference,
    getServerMutePreference
  );
  const isMutedRef = useRef(isMuted);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  // Stop & reset music when user logs out (user transitions from truthy -> null)
  useEffect(() => {
    const wasLoggedIn = Boolean(prevUserRef.current);
    prevUserRef.current = user;

    if (wasLoggedIn && !user && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.muted = isMutedRef.current;
    }
  }, [user]);

  // Keep local playing state synced with the actual <audio> element
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = DEFAULT_VOLUME;

    const handlePlay = () => setIsPlaying(!audio.muted);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const unlockOnLoginAttempt = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || isMutedRef.current) return;

    audio.muted = true;
    audio.volume = DEFAULT_VOLUME;
    audio.currentTime = 0;

    // Trigger play synchronously inside user gesture to satisfy mobile autoplay policies
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Autoplay might still be blocked on some devices; fail silently
      });
    }
  }, []);

  const playAfterLogin = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || isMutedRef.current) return;

    audio.currentTime = 0;
    audio.volume = DEFAULT_VOLUME;
    audio.muted = false;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    } else {
      setIsPlaying(true);
    }
  }, []);

  const cancelLoginAttempt = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    audio.currentTime = 0;
    audio.muted = isMutedRef.current;
    setIsPlaying(false);
  }, []);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying && !isMutedRef.current) {
      audio.pause();
      isMutedRef.current = true;
      setIsPlaying(false);
      saveMutePreference(true);
      return;
    }

    isMutedRef.current = false;
    saveMutePreference(false);
    audio.muted = false;
    audio.volume = DEFAULT_VOLUME;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    } else {
      setIsPlaying(true);
    }
  }, [isPlaying]);

  const value = useMemo(
    () => ({
      isPlaying,
      isMuted,
      unlockOnLoginAttempt,
      playAfterLogin,
      cancelLoginAttempt,
      toggleMusic,
    }),
    [isPlaying, isMuted, unlockOnLoginAttempt, playAfterLogin, cancelLoginAttempt, toggleMusic]
  );

  return (
    <MusicContext.Provider value={value}>
      <audio
        ref={audioRef}
        src={MUSIC_SRC}
        preload="none"
        playsInline
        aria-hidden="true"
      />
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const context = useContext(MusicContext);
  if (context === undefined) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return context;
}

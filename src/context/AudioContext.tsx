/**
 * Audio Context
 * Manages background audio playback for the app
 */

import { createContext, useState, useCallback, useRef, useEffect, type ReactNode } from 'react';

interface AudioContextType {
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  togglePlay: () => void;
  toggleMute: () => void;
  setVolume: (volume: number) => void;
  playSound: (soundType: 'click' | 'success' | 'levelup') => void;
}

const AudioContext = createContext<AudioContextType | null>(null);

const STORAGE_KEY = 'lumaroots_audio_pref';

// Audio file paths
const AUDIO_FILES = {
  ambient: '/audio/forest-ambient.mp3',
  click: '/audio/click.mp3',
  success: '/audio/success.mp3',
  levelup: '/audio/levelup.mp3',
};

interface AudioProviderProps {
  children: ReactNode;
}

export function AudioProvider({ children }: AudioProviderProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).muted : true; // Default muted
  });
  const [volume, setVolumeState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).volume : 0.3; // Default 30%
  });

  const ambientRef = useRef<HTMLAudioElement | null>(null);
  const sfxRefs = useRef<{ [key: string]: HTMLAudioElement }>({});

  // Initialize audio elements
  useEffect(() => {
    // Create ambient audio
    ambientRef.current = new Audio(AUDIO_FILES.ambient);
    ambientRef.current.loop = true;
    ambientRef.current.volume = isMuted ? 0 : volume;

    // Create SFX audio elements
    sfxRefs.current = {
      click: new Audio(AUDIO_FILES.click),
      success: new Audio(AUDIO_FILES.success),
      levelup: new Audio(AUDIO_FILES.levelup),
    };

    // Set SFX volumes
    Object.values(sfxRefs.current).forEach(audio => {
      audio.volume = isMuted ? 0 : Math.min(volume * 1.5, 1); // SFX slightly louder
    });

    return () => {
      if (ambientRef.current) {
        ambientRef.current.pause();
        ambientRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update volumes when changed
  useEffect(() => {
    if (ambientRef.current) {
      ambientRef.current.volume = isMuted ? 0 : volume;
    }
    Object.values(sfxRefs.current).forEach(audio => {
      audio.volume = isMuted ? 0 : Math.min(volume * 1.5, 1);
    });
  }, [volume, isMuted]);

  // Save preferences
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ muted: isMuted, volume }));
  }, [isMuted, volume]);

  const togglePlay = useCallback(() => {
    if (!ambientRef.current) return;

    if (isPlaying) {
      ambientRef.current.pause();
      setIsPlaying(false);
    } else {
      // Browser requires user interaction to play audio
      ambientRef.current.play().catch(err => {
        console.warn('Audio play failed:', err);
      });
      setIsPlaying(true);
    }
  }, [isPlaying]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev: boolean) => !prev);
  }, []);

  const setVolume = useCallback((newVolume: number) => {
    setVolumeState(Math.max(0, Math.min(1, newVolume)));
  }, []);

  const playSound = useCallback((soundType: 'click' | 'success' | 'levelup') => {
    if (isMuted) return;
    
    const audio = sfxRefs.current[soundType];
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {
        // Ignore play errors (user hasn't interacted yet)
      });
    }
  }, [isMuted]);

  return (
    <AudioContext.Provider value={{
      isPlaying,
      isMuted,
      volume,
      togglePlay,
      toggleMute,
      setVolume,
      playSound,
    }}>
      {children}
    </AudioContext.Provider>
  );
}

export { AudioContext, type AudioContextType };
export default AudioContext;

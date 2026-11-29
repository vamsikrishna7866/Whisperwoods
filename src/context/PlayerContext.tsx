import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Story } from '@/types';
import AudioPlayer from '@/components/AudioPlayer';

interface PlayerContextValue {
  currentStory: Story | null;
  queue: Story[];
  play: (story: Story, queue?: Story[]) => void;
  next: () => void;
  prev: () => void;
  stop: () => void;
}

const PlayerContext = createContext<PlayerContextValue | undefined>(undefined);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [currentStory, setCurrentStory] = useState<Story | null>(null);
  const [queue, setQueue] = useState<Story[]>([]);
  const [playKey, setPlayKey] = useState(0);

  function play(story: Story, q?: Story[]) {
    setCurrentStory(story);
    if (q) setQueue(q);
    setPlayKey((k) => k + 1);
  }

  function next() {
    if (!currentStory) return;
    const idx = queue.findIndex((s) => s.id === currentStory.id);
    if (idx >= 0 && idx < queue.length - 1) {
      setCurrentStory(queue[idx + 1]);
      setPlayKey((k) => k + 1);
    }
  }

  function prev() {
    if (!currentStory) return;
    const idx = queue.findIndex((s) => s.id === currentStory.id);
    if (idx > 0) {
      setCurrentStory(queue[idx - 1]);
      setPlayKey((k) => k + 1);
    }
  }

  function stop() {
    setCurrentStory(null);
  }

  const currentIdx = currentStory ? queue.findIndex((s) => s.id === currentStory.id) : -1;
  const hasNext = currentIdx >= 0 && currentIdx < queue.length - 1;
  const hasPrev = currentIdx > 0;

  const CATEGORY_EMOJIS: Record<string, string> = {
    bedtime: '🌙',
    moral: '🦊',
    folk_tales: '🌳',
    panchatantra: '🐾',
    mythology: '✨',
    adventure: '🧭',
    personal_memories: '📸',
  };

  return (
    <PlayerContext.Provider value={{ currentStory, queue, play, next, prev, stop }}>
      {children}
      {currentStory && (
        <div className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 animate-slide-up">
          <AudioPlayer
            key={playKey}
            src={currentStory.audio_url || ''}
            title={currentStory.title}
            narrator={currentStory.narrator_name || 'Anonymous'}
            coverEmoji={CATEGORY_EMOJIS[currentStory.category] || '📖'}
            onNext={hasNext ? next : undefined}
            onPrev={hasPrev ? prev : undefined}
            onEnded={hasNext ? next : undefined}
          />
        </div>
      )}
    </PlayerContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}

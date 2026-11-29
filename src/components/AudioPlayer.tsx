import { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Repeat, Loader2 } from 'lucide-react';
import { formatDuration } from '@/types';

interface AudioPlayerProps {
  src: string;
  title: string;
  narrator: string;
  coverEmoji?: string;
  onEnded?: () => void;
  onProgress?: (seconds: number) => void;
  onNext?: () => void;
  onPrev?: () => void;
}

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

export default function AudioPlayer({
  src,
  title,
  narrator,
  coverEmoji = ' narrating',
  onEnded,
  onProgress,
  onNext,
  onPrev,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [loading, setLoading] = useState(true);
  const [repeat, setRepeat] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = speed;
  }, [speed]);

  // Reset when src changes
  useEffect(() => {
    setCurrentTime(0);
    setIsPlaying(false);
    setLoading(true);
  }, [src]);

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(() => {});
    }
  }

  function handleSeek(e: React.MouseEvent<HTMLDivElement>) {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    audio.currentTime = pct * duration;
    setCurrentTime(audio.currentTime);
  }

  function cycleSpeed() {
    const idx = SPEEDS.indexOf(speed);
    setSpeed(SPEEDS[(idx + 1) % SPEEDS.length]);
  }

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="rounded-3xl border border-forest-100 bg-white/95 backdrop-blur p-5 shadow-xl">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
          setLoading(false);
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime);
          onProgress?.(e.currentTarget.currentTime);
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          onEnded?.();
          if (repeat && audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(() => {});
          }
        }}
        onWaiting={() => setLoading(true)}
        onPlaying={() => setLoading(false)}
      />

      <div className="flex items-center gap-4">
        {/* Cover */}
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-forest-500 to-forest-700 text-2xl text-cream-50 shadow-lg">
          <span>{coverEmoji}</span>
          {isPlaying && (
            <div className="absolute inset-0 flex items-end justify-center gap-0.5 rounded-2xl bg-bark-900/30 pb-2">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="wave-bar h-3"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Title + narrator */}
        <div className="min-w-0 flex-1">
          <h4 className="truncate font-serif text-lg font-semibold text-bark-800">{title}</h4>
          <p className="truncate text-sm text-forest-600">by {narrator}</p>
        </div>

        {/* Loading */}
        {loading && (
          <Loader2 className="h-5 w-5 animate-spin text-forest-400" />
        )}
      </div>

      {/* Progress bar */}
      <div className="mt-4">
        <div
          className="group relative h-2 cursor-pointer rounded-full bg-forest-100"
          onClick={handleSeek}
        >
          <div
            className="absolute left-0 top-0 h-2 rounded-full bg-gradient-to-r from-forest-500 to-amber-400 transition-all"
            style={{ width: `${progress}%` }}
          />
          <div
            className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-md opacity-0 transition-opacity group-hover:opacity-100"
            style={{ left: `${progress}%` }}
          />
        </div>
        <div className="mt-1.5 flex justify-between text-xs text-forest-500">
          <span>{formatDuration(currentTime)}</span>
          <span>{formatDuration(duration)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setMuted(!muted)}
            className="rounded-full p-2 text-forest-600 transition-colors hover:bg-forest-100"
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              setVolume(v);
              setMuted(v === 0);
              if (audioRef.current) audioRef.current.volume = v;
            }}
            className="h-1 w-20 cursor-pointer accent-forest-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onPrev}
            disabled={!onPrev}
            className="rounded-full p-2 text-forest-600 transition-colors hover:bg-forest-100 disabled:opacity-30"
            aria-label="Previous"
          >
            <SkipBack className="h-5 w-5" />
          </button>

          <button
            onClick={togglePlay}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-forest-600 text-cream-50 shadow-lg transition-all hover:bg-forest-700 active:scale-95"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="ml-0.5 h-6 w-6" />}
          </button>

          <button
            onClick={onNext}
            disabled={!onNext}
            className="rounded-full p-2 text-forest-600 transition-colors hover:bg-forest-100 disabled:opacity-30"
            aria-label="Next"
          >
            <SkipForward className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setRepeat(!repeat)}
            className={`rounded-full p-2 transition-colors ${repeat ? 'text-amber-500 bg-amber-50' : 'text-forest-600 hover:bg-forest-100'}`}
            aria-label="Repeat"
          >
            <Repeat className="h-5 w-5" />
          </button>
          <button
            onClick={cycleSpeed}
            className="rounded-full px-2 py-1 text-xs font-bold text-forest-600 transition-colors hover:bg-forest-100"
            aria-label="Playback speed"
          >
            {speed}x
          </button>
        </div>
      </div>
    </div>
  );
}

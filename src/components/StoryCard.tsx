import { Link } from 'react-router-dom';
import { Play, Heart, Clock, Globe } from 'lucide-react';
import type { Story } from '@/types';
import { CATEGORY_LABELS, LANGUAGE_LABELS, formatDuration, timeAgo } from '@/types';

interface StoryCardProps {
  story: Story;
  isFavorite?: boolean;
  onToggleFavorite?: (story: Story) => void;
  onPlay?: (story: Story) => void;
}

const CATEGORY_EMOJIS: Record<string, string> = {
  bedtime: '🌙',
  moral: '🦊',
  folk_tales: '🌳',
  panchatantra: '🐾',
  mythology: '✨',
  adventure: '🧭',
  personal_memories: '📸',
};

export default function StoryCard({ story, isFavorite, onToggleFavorite, onPlay }: StoryCardProps) {
  const hasAudio = !!story.audio_url;

  return (
    <div className="card card-hover group flex flex-col overflow-hidden">
      {/* Cover */}
      <div className="relative aspect-[16/10] bg-gradient-to-br from-forest-100 to-cream-200">
        <div className="absolute inset-0 flex items-center justify-center text-6xl opacity-80">
          {CATEGORY_EMOJIS[story.category] || '📖'}
        </div>
        {story.is_ai_generated && (
          <span className="absolute left-3 top-3 chip bg-amber-100 text-amber-700">
            <span>✨</span> AI Story
          </span>
        )}
        {hasAudio && (
          <button
            onClick={() => onPlay?.(story)}
            className="absolute bottom-3 right-3 flex h-12 w-12 items-center justify-center rounded-full bg-forest-600 text-cream-50 shadow-xl transition-all hover:scale-110 hover:bg-forest-700 active:scale-95"
            aria-label="Play story"
          >
            <Play className="ml-0.5 h-5 w-5" />
          </button>
        )}
        {!hasAudio && story.is_ai_generated && (
          <button
            onClick={() => onPlay?.(story)}
            className="absolute bottom-3 right-3 flex h-12 w-12 items-center justify-center rounded-full bg-amber-500 text-bark-900 shadow-xl transition-all hover:scale-110 hover:bg-amber-400 active:scale-95"
            aria-label="Read story"
          >
            <Play className="ml-0.5 h-5 w-5" />
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center gap-2">
          <span className="chip bg-forest-100 text-forest-700">
            {CATEGORY_LABELS[story.category]}
          </span>
          <span className="flex items-center gap-1 text-xs text-forest-400">
            <Globe className="h-3 w-3" />
            {LANGUAGE_LABELS[story.language].split(' ')[0]}
          </span>
        </div>

        <h3 className="font-serif text-lg font-bold leading-snug text-bark-800 line-clamp-2">
          {story.title}
        </h3>
        <p className="mt-1 text-sm text-forest-600 line-clamp-2">{story.description}</p>

        <div className="mt-auto flex items-center justify-between pt-4 text-xs text-forest-400">
          <span className="font-medium text-forest-600">by {story.narrator_name || 'Anonymous'}</span>
          {story.duration_seconds > 0 && (
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatDuration(story.duration_seconds)}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-forest-50 pt-3">
          <span className="text-xs text-forest-300">{timeAgo(story.created_at)}</span>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-xs text-forest-400">
              <Play className="h-3 w-3" />
              {story.play_count}
            </span>
            {onToggleFavorite && (
              <button
                onClick={() => onToggleFavorite(story)}
                className={`transition-all hover:scale-110 ${isFavorite ? 'text-red-500' : 'text-forest-300 hover:text-red-400'}`}
                aria-label="Toggle favorite"
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function StoryCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="aspect-[16/10] animate-pulse bg-forest-100" />
      <div className="p-4">
        <div className="mb-2 h-5 w-24 animate-pulse rounded-full bg-forest-100" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-forest-100" />
        <div className="mt-2 h-4 w-full animate-pulse rounded bg-forest-50" />
        <div className="mt-4 h-3 w-1/2 animate-pulse rounded bg-forest-50" />
      </div>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-forest-200 bg-white/50 px-6 py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-forest-100 text-forest-500">
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="font-serif text-xl font-bold text-bark-800">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-forest-500">{description}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-primary mt-6 text-sm">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

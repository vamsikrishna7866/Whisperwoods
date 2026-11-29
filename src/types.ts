export type Category =
  | 'bedtime'
  | 'moral'
  | 'folk_tales'
  | 'panchatantra'
  | 'mythology'
  | 'adventure'
  | 'personal_memories';

export type Language = 'telugu' | 'hindi' | 'kannada' | 'english' | 'other';

export type Visibility = 'private' | 'public';

export type ProfileRole = 'listener' | 'storyteller';

export interface Profile {
  id: string;
  display_name: string;
  bio: string;
  avatar_url: string;
  role: ProfileRole;
  created_at: string;
}

export interface Story {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: Category;
  language: Language;
  narrator_name: string;
  audio_url: string;
  duration_seconds: number;
  visibility: Visibility;
  age_group: string;
  is_ai_generated: boolean;
  ai_text: string | null;
  play_count: number;
  created_at: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  story_id: string;
  created_at: string;
}

export interface ListeningHistory {
  id: string;
  user_id: string;
  story_id: string;
  progress_seconds: number;
  listened_at: string;
}

export interface StoryWithFavorite extends Story {
  favorite_id?: string | null;
}

export const CATEGORY_LABELS: Record<Category, string> = {
  bedtime: 'Bedtime',
  moral: 'Moral Stories',
  folk_tales: 'Folk Tales',
  panchatantra: 'Panchatantra',
  mythology: 'Mythology',
  adventure: 'Adventure',
  personal_memories: 'Personal Memories',
};

export const CATEGORY_ICONS: Record<Category, string> = {
  bedtime: 'Moon',
  moral: 'Heart',
  folk_tales: 'Trees',
  panchatantra: 'Cat',
  mythology: 'Sparkles',
  adventure: 'Compass',
  personal_memories: 'Camera',
};

export const LANGUAGE_LABELS: Record<Language, string> = {
  telugu: 'తెలుగు (Telugu)',
  hindi: 'हिंदी (Hindi)',
  kannada: 'ಕನ್ನಡ (Kannada)',
  english: 'English',
  other: 'Other',
};

export const LANGUAGES: Language[] = ['telugu', 'hindi', 'kannada', 'english', 'other'];
export const CATEGORIES: Category[] = [
  'bedtime',
  'moral',
  'folk_tales',
  'panchatantra',
  'mythology',
  'adventure',
  'personal_memories',
];

export function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function timeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  const intervals: [number, string][] = [
    [31536000, 'year'],
    [2592000, 'month'],
    [604800, 'week'],
    [86400, 'day'],
    [3600, 'hour'],
    [60, 'minute'],
  ];
  for (const [secs, label] of intervals) {
    const count = Math.floor(seconds / secs);
    if (count >= 1) return `${count} ${label}${count > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

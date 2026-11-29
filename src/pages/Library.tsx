import { useEffect, useState, useCallback } from 'react';
import { Search, Filter, X, Library as LibraryIcon, Loader2 } from 'lucide-react';
import StoryCard, { StoryCardSkeleton, EmptyState } from '@/components/StoryCard';
import { usePlayer } from '@/context/PlayerContext';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import type { Story, Category, Language } from '@/types';
import { CATEGORIES, CATEGORY_LABELS, LANGUAGES, LANGUAGE_LABELS } from '@/types';

export default function Library() {
  const { play } = usePlayer();
  const { user } = useAuth();
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'all'>('all');
  const [languageFilter, setLanguageFilter] = useState<Language | 'all'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());

  const loadStories = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('stories')
      .select('*')
      .eq('visibility', 'public')
      .order('created_at', { ascending: false });

    if (categoryFilter !== 'all') query = query.eq('category', categoryFilter);
    if (languageFilter !== 'all') query = query.eq('language', languageFilter);
    if (search.trim()) query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%,narrator_name.ilike.%${search}%`);

    const { data, error } = await query.limit(60);
    if (error) {
      console.error('Library load error:', error.message);
    }
    setStories((data as Story[]) || []);
    setLoading(false);
  }, [categoryFilter, languageFilter, search]);

  const loadFavorites = useCallback(async () => {
    if (!user) {
      setFavoriteIds(new Set());
      return;
    }
    const { data } = await supabase
      .from('favorites')
      .select('story_id')
      .eq('user_id', user.id);
    setFavoriteIds(new Set((data || []).map((f) => f.story_id)));
  }, [user]);

  useEffect(() => {
    loadStories();
  }, [loadStories]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  async function toggleFavorite(story: Story) {
    if (!user) {
      window.location.href = '/signin';
      return;
    }
    const isFav = favoriteIds.has(story.id);
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (isFav) next.delete(story.id);
      else next.add(story.id);
      return next;
    });

    if (isFav) {
      await supabase.from('favorites').delete().eq('user_id', user.id).eq('story_id', story.id);
    } else {
      await supabase.from('favorites').insert({ user_id: user.id, story_id: story.id });
    }
  }

  function handlePlay(story: Story) {
    play(story, stories);
    // Increment play count
    supabase
      .from('stories')
      .update({ play_count: story.play_count + 1 })
      .eq('id', story.id)
      .then(() => loadStories());

    // Record listening history
    if (user) {
      supabase.from('listening_history').insert({
        user_id: user.id,
        story_id: story.id,
      });
    }
  }

  const activeFilters =
    (categoryFilter !== 'all' ? 1 : 0) + (languageFilter !== 'all' ? 1 : 0);

  return (
    <div className="animate-fade-in mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-bark-800 sm:text-4xl">Story Library</h1>
        <p className="mt-2 text-forest-500">
          Browse stories by language, category and narrator — or search for a favorite.
        </p>
      </div>

      {/* Search + filter toggle */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-forest-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stories, narrators..."
            className="input-field pl-12"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`btn-secondary relative ${showFilters ? 'bg-forest-600 text-cream-50' : ''}`}
        >
          <Filter className="h-5 w-5" />
          Filters
          {activeFilters > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-xs font-bold text-bark-900">
              {activeFilters}
            </span>
          )}
        </button>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="mb-6 animate-slide-up rounded-3xl border border-forest-100 bg-white p-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-forest-700">Category</label>
              <div className="flex flex-wrap gap-2">
                <FilterChip
                  active={categoryFilter === 'all'}
                  onClick={() => setCategoryFilter('all')}
                  label="All"
                />
                {CATEGORIES.map((cat) => (
                  <FilterChip
                    key={cat}
                    active={categoryFilter === cat}
                    onClick={() => setCategoryFilter(cat)}
                    label={CATEGORY_LABELS[cat]}
                  />
                ))}
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-forest-700">Language</label>
              <div className="flex flex-wrap gap-2">
                <FilterChip
                  active={languageFilter === 'all'}
                  onClick={() => setLanguageFilter('all')}
                  label="All"
                />
                {LANGUAGES.map((lang) => (
                  <FilterChip
                    key={lang}
                    active={languageFilter === lang}
                    onClick={() => setLanguageFilter(lang)}
                    label={LANGUAGE_LABELS[lang].split(' ')[0]}
                  />
                ))}
              </div>
            </div>
          </div>
          {activeFilters > 0 && (
            <button
              onClick={() => {
                setCategoryFilter('all');
                setLanguageFilter('all');
              }}
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-forest-600 hover:underline"
            >
              <X className="h-4 w-4" />
              Clear all filters
            </button>
          )}
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <StoryCardSkeleton key={i} />
          ))}
        </div>
      ) : stories.length === 0 ? (
        <EmptyState
          icon={LibraryIcon}
          title="No stories found"
          description="Try adjusting your filters or search terms. New stories are being added every day!"
          actionLabel="Record a Story"
          actionTo="/record"
        />
      ) : (
        <>
          <p className="mb-4 text-sm text-forest-400">
            {stories.length} {stories.length === 1 ? 'story' : 'stories'} found
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {stories.map((story) => (
              <StoryCard
                key={story.id}
                story={story}
                isFavorite={favoriteIds.has(story.id)}
                onToggleFavorite={toggleFavorite}
                onPlay={handlePlay}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
        active
          ? 'bg-forest-600 text-cream-50 shadow-md'
          : 'bg-forest-50 text-forest-700 hover:bg-forest-100'
      }`}
    >
      {label}
    </button>
  );
}

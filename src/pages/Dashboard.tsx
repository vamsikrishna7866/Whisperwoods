import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Mic,
  Sparkles,
  Heart,
  Clock,
  Play,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  Headphones,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { usePlayer } from '@/context/PlayerContext';
import { supabase } from '@/lib/supabase';
import type { Story } from '@/types';
import { CATEGORY_LABELS, LANGUAGE_LABELS, formatDuration, timeAgo } from '@/types';
import { EmptyState } from '@/components/StoryCard';

export default function Dashboard() {
  const { user, profile, signOut } = useAuth();
  const { play } = usePlayer();
  const navigate = useNavigate();
  const [myStories, setMyStories] = useState<Story[]>([]);
  const [history, setHistory] = useState<Story[]>([]);
  const [favorites, setFavorites] = useState<Story[]>([]);
  const [stats, setStats] = useState({ totalStories: 0, totalPlays: 0, totalListening: 0 });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'stories' | 'history' | 'favorites'>('stories');

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    const [storiesRes, historyRes, favRes] = await Promise.all([
      supabase.from('stories').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase
        .from('listening_history')
        .select('story_id, listened_at, progress_seconds, stories!inner(*)')
        .eq('user_id', user.id)
        .order('listened_at', { ascending: false })
        .limit(10),
      supabase
        .from('favorites')
        .select('story_id, stories!inner(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
    ]);

    setMyStories((storiesRes.data as Story[]) || []);

    const histStories = ((historyRes.data as any[]) || [])
      .map((h) => (h.stories as Story))
      .filter(Boolean);
    setHistory(histStories);

    const favStories = ((favRes.data as any[]) || [])
      .map((f) => (f.stories as Story))
      .filter(Boolean);
    setFavorites(favStories);

    const totalPlays = ((storiesRes.data as Story[]) || []).reduce(
      (sum, s) => sum + s.play_count,
      0
    );
    setStats({
      totalStories: storiesRes.data?.length || 0,
      totalPlays,
      totalListening: histStories.length,
    });

    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  if (!user) {
    navigate('/signin');
    return null;
  }

  async function handleDelete(story: Story) {
    if (!confirm(`Delete "${story.title}"? This cannot be undone.`)) return;
    await supabase.from('stories').delete().eq('id', story.id);
    load();
  }

  async function toggleVisibility(story: Story) {
    const newVis = story.visibility === 'public' ? 'private' : 'public';
    await supabase.from('stories').update({ visibility: newVis }).eq('id', story.id);
    load();
  }

  function handlePlay(story: Story, list: Story[]) {
    if (story.audio_url) {
      play(story, list);
      supabase.from('stories').update({ play_count: story.play_count + 1 }).eq('id', story.id);
      supabase.from('listening_history').insert({ user_id: user!.id, story_id: story.id });
    }
  }

  return (
    <div className="animate-fade-in mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-bark-800">
            Welcome, {profile?.display_name || user.email}
          </h1>
          <p className="mt-1 text-forest-500">Manage your stories, history and favorites</p>
        </div>
        <div className="flex gap-2">
          <Link to="/record" className="btn-primary text-sm">
            <Mic className="h-4 w-4" />
            Record
          </Link>
          <Link to="/create" className="btn-accent text-sm">
            <Sparkles className="h-4 w-4" />
            AI Story
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={Mic}
          label="Stories Created"
          value={stats.totalStories}
          color="bg-forest-100 text-forest-700"
        />
        <StatCard
          icon={TrendingUp}
          label="Total Plays"
          value={stats.totalPlays}
          color="bg-amber-100 text-amber-700"
        />
        <StatCard
          icon={Headphones}
          label="Stories Listened"
          value={stats.totalListening}
          color="bg-cream-200 text-bark-800"
        />
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-1 rounded-full bg-forest-50 p-1">
        <TabButton
          active={activeTab === 'stories'}
          onClick={() => setActiveTab('stories')}
          icon={Mic}
          label="My Stories"
          count={myStories.length}
        />
        <TabButton
          active={activeTab === 'favorites'}
          onClick={() => setActiveTab('favorites')}
          icon={Heart}
          label="Favorites"
          count={favorites.length}
        />
        <TabButton
          active={activeTab === 'history'}
          onClick={() => setActiveTab('history')}
          icon={Clock}
          label="History"
          count={history.length}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-forest-400" />
        </div>
      ) : activeTab === 'stories' ? (
        myStories.length === 0 ? (
          <EmptyState
            icon={Mic}
            title="No stories yet"
            description="Record your first story or generate one with AI. Your recordings will appear here."
            actionLabel="Record a Story"
            actionTo="/record"
          />
        ) : (
          <div className="space-y-3">
            {myStories.map((story) => (
              <div
                key={story.id}
                className="card flex items-center gap-4 p-4 transition-all hover:shadow-md"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-forest-500 to-forest-700 text-2xl text-cream-50">
                  {story.is_ai_generated ? '✨' : '🎙️'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate font-serif font-bold text-bark-800">{story.title}</h3>
                    <span
                      className={`chip ${
                        story.visibility === 'public'
                          ? 'bg-forest-100 text-forest-700'
                          : 'bg-cream-200 text-bark-700'
                      }`}
                    >
                      {story.visibility === 'public' ? (
                        <>
                          <Eye className="h-3 w-3" /> Public
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3 w-3" /> Private
                        </>
                      )}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-forest-400">
                    <span>{CATEGORY_LABELS[story.category]}</span>
                    <span>·</span>
                    <span>{LANGUAGE_LABELS[story.language].split(' ')[0]}</span>
                    {story.duration_seconds > 0 && (
                      <>
                        <span>·</span>
                        <span>{formatDuration(story.duration_seconds)}</span>
                      </>
                    )}
                    <span>·</span>
                    <span>{story.play_count} plays</span>
                    <span>·</span>
                    <span>{timeAgo(story.created_at)}</span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {story.audio_url && (
                    <button
                      onClick={() => handlePlay(story, myStories)}
                      className="rounded-full p-2 text-forest-600 hover:bg-forest-100"
                      aria-label="Play"
                    >
                      <Play className="h-5 w-5" />
                    </button>
                  )}
                  <button
                    onClick={() => toggleVisibility(story)}
                    className="rounded-full p-2 text-forest-600 hover:bg-forest-100"
                    aria-label="Toggle visibility"
                  >
                    {story.visibility === 'public' ? (
                      <Eye className="h-5 w-5" />
                    ) : (
                      <EyeOff className="h-5 w-5" />
                    )}
                  </button>
                  <button
                    onClick={() => handleDelete(story)}
                    className="rounded-full p-2 text-red-500 hover:bg-red-50"
                    aria-label="Delete"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : activeTab === 'favorites' ? (
        favorites.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No favorites yet"
            description="Tap the heart icon on any story to save it here for quick access."
            actionLabel="Browse Library"
            actionTo="/library"
          />
        ) : (
          <div className="space-y-3">
            {favorites.map((story) => (
              <div key={story.id} className="card flex items-center gap-4 p-4 hover:shadow-md">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-2xl">
                  ❤️
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-serif font-bold text-bark-800">{story.title}</h3>
                  <p className="truncate text-sm text-forest-500">by {story.narrator_name}</p>
                </div>
                {story.audio_url && (
                  <button
                    onClick={() => handlePlay(story, favorites)}
                    className="rounded-full p-2 text-forest-600 hover:bg-forest-100"
                  >
                    <Play className="h-5 w-5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )
      ) : history.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No listening history"
          description="Stories you listen to will appear here so you can pick up where you left off."
          actionLabel="Browse Library"
          actionTo="/library"
        />
      ) : (
        <div className="space-y-3">
          {history.map((story, i) => (
            <div key={`${story.id}-${i}`} className="card flex items-center gap-4 p-4 hover:shadow-md">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-forest-400 to-forest-600 text-2xl text-cream-50">
                🎧
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-serif font-bold text-bark-800">{story.title}</h3>
                <p className="truncate text-sm text-forest-500">by {story.narrator_name}</p>
              </div>
              {story.audio_url && (
                <button
                  onClick={() => handlePlay(story, history)}
                  className="rounded-full p-2 text-forest-600 hover:bg-forest-100"
                >
                  <Play className="h-5 w-5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-2xl font-bold text-bark-800">{value}</p>
        <p className="text-sm text-forest-500">{label}</p>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon: Icon,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  count: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all ${
        active ? 'bg-forest-600 text-cream-50 shadow-md' : 'text-forest-700 hover:bg-forest-100'
      }`}
    >
      <Icon className="h-4 w-4" />
      <span className="hidden sm:inline">{label}</span>
      <span className="sm:hidden">{label.split(' ')[0]}</span>
      <span
        className={`rounded-full px-1.5 text-xs ${
          active ? 'bg-cream-50/20 text-cream-50' : 'bg-forest-100 text-forest-600'
        }`}
      >
        {count}
      </span>
    </button>
  );
}

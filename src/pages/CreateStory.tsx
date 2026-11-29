import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Loader2,
  AlertCircle,
  ArrowLeft,
  Wand2,
  Volume2,
  Square,
  Save,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { usePlayer } from '@/context/PlayerContext';
import { supabase } from '@/lib/supabase';
import type { Category, Language } from '@/types';
import { CATEGORIES, CATEGORY_LABELS, LANGUAGES, LANGUAGE_LABELS } from '@/types';

const AGE_GROUPS = ['3-5', '6-8', '9-12'];

const PROMPT_SUGGESTIONS = [
  'A brave little mouse who befriends a lion',
  'A magical tree that grants wishes to kind children',
  'A space adventure to the moon with a talking robot',
  'A wise old owl teaches a young bird about patience',
  'A girl who discovers a hidden waterfall in the forest',
];

export default function CreateStory() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { play } = usePlayer();

  const [prompt, setPrompt] = useState('');
  const [category, setCategory] = useState<Category>('adventure');
  const [language, setLanguage] = useState<Language>('english');
  const [ageGroup, setAgeGroup] = useState('6-8');
  const [duration, setDuration] = useState('short');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedText, setGeneratedText] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleGenerate() {
    if (!prompt.trim()) {
      setError('Please enter a story idea or prompt.');
      return;
    }
    setLoading(true);
    setError(null);
    setGeneratedText('');
    setSaved(false);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-story`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            prompt: prompt.trim(),
            category,
            language,
            ageGroup,
            duration,
          }),
        }
      );

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.error || `Request failed (${response.status})`);
      }

      const data = await response.json();
      if (!data.story || typeof data.story !== 'string') {
        throw new Error('The AI returned an unexpected response. Please try again.');
      }
      setGeneratedText(data.story);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not generate a story right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  function speak() {
    if (!generatedText) return;
    if ('speechSynthesis' in window) {
      if (speaking) {
        window.speechSynthesis.cancel();
        setSpeaking(false);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(generatedText);
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      const langMap: Record<Language, string> = {
        telugu: 'te-IN',
        hindi: 'hi-IN',
        kannada: 'kn-IN',
        english: 'en-US',
        other: 'en-US',
      };
      utterance.lang = langMap[language];
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setSpeaking(true);
    } else {
      setError('Your browser does not support text-to-speech narration.');
    }
  }

  async function handleSave() {
    if (!user) {
      navigate('/signin');
      return;
    }
    if (!generatedText) return;

    setSaving(true);
    setError(null);

    try {
      const { error: dbError } = await supabase.from('stories').insert({
        user_id: user.id,
        title: prompt.trim().slice(0, 80),
        description: `AI-generated ${CATEGORY_LABELS[category]} story for ages ${ageGroup}.`,
        category,
        language,
        narrator_name: 'AI Storyteller',
        audio_url: '',
        duration_seconds: 0,
        visibility: 'private',
        is_ai_generated: true,
        ai_text: generatedText,
      });

      if (dbError) throw dbError;
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save story.');
    } finally {
      setSaving(false);
    }
  }

  function reset() {
    setPrompt('');
    setGeneratedText('');
    setError(null);
    setSaved(false);
    setSpeaking(false);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }

  return (
    <div className="animate-fade-in mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-forest-600 hover:text-forest-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>

      <div className="mb-8">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-700">
          <Sparkles className="h-4 w-4" />
          AI Story Generator
        </div>
        <h1 className="font-serif text-3xl font-bold text-bark-800 sm:text-4xl">
          Create a New Story
        </h1>
        <p className="mt-2 text-forest-500">
          Describe a story idea and our AI will craft a child-friendly tale. Then listen to it with
          text-to-speech narration.
        </p>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Prompt input */}
      <div className="card p-6">
        <label className="mb-2 block text-sm font-semibold text-forest-700">
          Your Story Idea
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g. A clever fox outwits a greedy crow in the forest..."
          rows={3}
          className="input-field resize-none"
          disabled={loading || !!generatedText}
        />

        {/* Suggestions */}
        {!generatedText && !loading && (
          <div className="mt-4">
            <p className="mb-2 text-xs font-semibold text-forest-400">Try one of these:</p>
            <div className="flex flex-wrap gap-2">
              {PROMPT_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => setPrompt(s)}
                  className="rounded-full bg-forest-50 px-3 py-1.5 text-xs font-medium text-forest-600 transition-all hover:bg-forest-100"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Preferences */}
        {!generatedText && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-forest-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="input-field cursor-pointer"
                disabled={loading}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-forest-700">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="input-field cursor-pointer"
                disabled={loading}
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {LANGUAGE_LABELS[lang]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-forest-700">Age Group</label>
              <div className="flex gap-2">
                {AGE_GROUPS.map((age) => (
                  <button
                    key={age}
                    onClick={() => setAgeGroup(age)}
                    disabled={loading}
                    className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${
                      ageGroup === age
                        ? 'bg-forest-600 text-cream-50'
                        : 'bg-forest-50 text-forest-700 hover:bg-forest-100'
                    }`}
                  >
                    {age}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-forest-700">Length</label>
              <div className="flex gap-2">
                {[
                  { val: 'short', label: 'Short' },
                  { val: 'medium', label: 'Medium' },
                  { val: 'long', label: 'Long' },
                ].map((d) => (
                  <button
                    key={d.val}
                    onClick={() => setDuration(d.val)}
                    disabled={loading}
                    className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${
                      duration === d.val
                        ? 'bg-forest-600 text-cream-50'
                        : 'bg-forest-50 text-forest-700 hover:bg-forest-100'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Generate button */}
        {!generatedText && (
          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="btn-accent mt-6 w-full"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Creating your story...
              </>
            ) : (
              <>
                <Wand2 className="h-5 w-5" />
                Generate Story
              </>
            )}
          </button>
        )}
      </div>

      {/* Generated story */}
      {generatedText && (
        <div className="mt-6 card animate-slide-up overflow-hidden">
          <div className="flex items-center justify-between border-b border-forest-50 p-5">
            <h2 className="font-serif text-xl font-bold text-bark-800">Your Story</h2>
            <div className="flex gap-2">
              <button
                onClick={speak}
                className={`btn-ghost text-sm ${speaking ? 'text-red-500 hover:bg-red-50' : ''}`}
              >
                {speaking ? (
                  <>
                    <Square className="h-4 w-4 fill-current" />
                    Stop
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" />
                    Listen
                  </>
                )}
              </button>
              <button onClick={reset} className="btn-ghost text-sm">
                <RotateCcw className="h-4 w-4" />
                New
              </button>
            </div>
          </div>
          <div className="max-h-[500px] overflow-y-auto p-6">
            <p className="whitespace-pre-wrap font-serif text-lg leading-relaxed text-bark-800">
              {generatedText}
            </p>
          </div>
          {user && !saved && (
            <div className="border-t border-forest-50 p-5">
              <button onClick={handleSave} disabled={saving} className="btn-primary w-full">
                {saving ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-5 w-5" />
                    Save to My Stories
                  </>
                )}
              </button>
            </div>
          )}
          {saved && (
            <div className="border-t border-forest-50 bg-forest-50 p-5 text-center text-sm font-semibold text-forest-700">
              Story saved to your dashboard!
            </div>
          )}
          {!user && (
            <div className="border-t border-forest-50 p-5 text-center">
              <p className="text-sm text-forest-500">
                <Link to="/signup" className="font-semibold text-forest-700 hover:underline">
                  Sign up
                </Link>{' '}
                to save this story to your collection
              </p>
            </div>
          )}
        </div>
      )}

      {/* Speaking indicator */}
      {speaking && (
        <div className="mt-4 flex items-center justify-center gap-2 text-sm text-forest-600">
          <div className="flex items-end gap-1">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="wave-bar h-4" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
          Narrating story...
        </div>
      )}
    </div>
  );
}

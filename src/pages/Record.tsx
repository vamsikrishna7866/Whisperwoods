import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mic,
  Square,
  Upload,
  Loader2,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Save,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import type { Category, Language, Visibility } from '@/types';
import { CATEGORIES, CATEGORY_LABELS, LANGUAGES, LANGUAGE_LABELS } from '@/types';

type RecordingState = 'idle' | 'recording' | 'stopped' | 'uploaded';

export default function Record() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [state, setState] = useState<RecordingState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Story metadata
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('bedtime');
  const [language, setLanguage] = useState<Language>('english');
  const [visibility, setVisibility] = useState<Visibility>('private');
  const [narratorName, setNarratorName] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile?.display_name) setNarratorName(profile.display_name);
  }, [profile]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function startRecording() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        setState('stopped');
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
      };

      recorder.start();
      setState('recording');
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime((t) => t + 1);
      }, 1000);
    } catch (err) {
      setError(
        'Could not access your microphone. Please allow microphone access and try again, or upload an audio file instead.'
      );
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      setError('Please select an audio file (MP3, WAV, M4A, etc.)');
      return;
    }
    setError(null);
    setAudioBlob(file);
    setAudioUrl(URL.createObjectURL(file));
    setState('stopped');
  }

  function resetRecording() {
    setAudioBlob(null);
    setAudioUrl('');
    setState('idle');
    setRecordingTime(0);
    setError(null);
  }

  async function handleSave() {
    if (!user) {
      navigate('/signin');
      return;
    }
    if (!title.trim()) {
      setError('Please enter a story title.');
      return;
    }
    if (!audioBlob) {
      setError('Please record or upload an audio file first.');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const fileExt = audioBlob.type.split('/')[1] || 'webm';
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('story-audio')
        .upload(fileName, audioBlob, { contentType: audioBlob.type });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('story-audio')
        .getPublicUrl(fileName);

      const { error: dbError } = await supabase.from('stories').insert({
        user_id: user.id,
        title: title.trim(),
        description: description.trim(),
        category,
        language,
        narrator_name: narratorName.trim() || profile?.display_name || 'Anonymous',
        audio_url: urlData.publicUrl,
        duration_seconds: recordingTime,
        visibility,
        is_ai_generated: false,
      });

      if (dbError) throw dbError;

      setSuccess(true);
      setState('uploaded');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save story. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="card p-12">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-forest-100 text-forest-600">
            <Mic className="h-8 w-8" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-bark-800">Sign In to Record</h1>
          <p className="mt-2 text-forest-500">
            You need an account to record and save stories. It's free!
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/signin" className="btn-primary">Sign In</Link>
            <Link to="/signup" className="btn-secondary">Create Account</Link>
          </div>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="card animate-slide-up p-12">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-forest-100 text-forest-600">
            <CheckCircle className="h-8 w-8" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-bark-800">Story Saved!</h1>
          <p className="mt-2 text-forest-500">
            Your story "{title}" has been saved{visibility === 'public' ? ' and published to the library' : ' privately'}.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={() => navigate('/dashboard')} className="btn-primary">
              Go to Dashboard
            </button>
            <button
              onClick={() => {
                resetRecording();
                setTitle('');
                setDescription('');
                setSuccess(false);
                setState('idle');
              }}
              className="btn-secondary"
            >
              Record Another
            </button>
          </div>
        </div>
      </div>
    );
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

      <h1 className="font-serif text-3xl font-bold text-bark-800">Record a Story</h1>
      <p className="mt-2 text-forest-500">
        Record directly in your browser or upload an existing audio file. Your voice is preserved
        exactly as recorded — no AI replacement.
      </p>

      {error && (
        <div className="mt-6 flex items-start gap-2 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Recording section */}
      <div className="mt-8 card p-8">
        {state === 'idle' && (
          <div className="text-center">
            <div className="mb-6 flex flex-col items-center gap-4">
              <button
                onClick={startRecording}
                className="group relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-forest-500 to-forest-700 text-cream-50 shadow-xl transition-all hover:scale-105 active:scale-95"
              >
                <span className="absolute inset-0 rounded-full bg-forest-400/50 animate-ping group-hover:opacity-75" />
                <Mic className="relative h-12 w-12" />
              </button>
              <div>
                <p className="font-serif text-xl font-bold text-bark-800">Tap to Record</p>
                <p className="text-sm text-forest-500">Your microphone will be used for recording</p>
              </div>
            </div>

            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-forest-100" />
              <span className="text-sm font-semibold text-forest-400">OR</span>
              <div className="h-px flex-1 bg-forest-100" />
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button onClick={() => fileInputRef.current?.click()} className="btn-secondary w-full">
              <Upload className="h-5 w-5" />
              Upload Audio File
            </button>
          </div>
        )}

        {state === 'recording' && (
          <div className="text-center">
            <div className="mb-6 flex flex-col items-center gap-4">
              <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-red-500 text-cream-50 shadow-xl">
                <span className="absolute inset-0 rounded-full bg-red-400/50 animate-ping" />
                <Square className="relative h-10 w-10 fill-current" />
              </div>
              <div>
                <p className="font-serif text-3xl font-bold text-bark-800 tabular-nums">
                  {formatTime(recordingTime)}
                </p>
                <p className="text-sm text-red-500">Recording in progress...</p>
              </div>
            </div>
            <button onClick={stopRecording} className="btn-primary">
              <Square className="h-5 w-5 fill-current" />
              Stop Recording
            </button>
          </div>
        )}

        {state === 'stopped' && audioUrl && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-bark-800">Preview your recording</h3>
              <button onClick={resetRecording} className="btn-ghost text-sm text-red-500 hover:bg-red-50">
                <Trash2 className="h-4 w-4" />
                Discard
              </button>
            </div>
            <audio src={audioUrl} controls className="w-full rounded-xl" />
            {recordingTime > 0 && (
              <p className="mt-2 text-sm text-forest-400">Duration: {formatTime(recordingTime)}</p>
            )}
          </div>
        )}
      </div>

      {/* Metadata form */}
      {state === 'stopped' && (
        <div className="mt-6 card animate-slide-up p-8">
          <h2 className="mb-6 font-serif text-xl font-bold text-bark-800">Story Details</h2>
          <div className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-forest-700">
                Story Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. The Clever Rabbit and the Lion"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-forest-700">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe what this story is about..."
                rows={3}
                className="input-field resize-none"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-forest-700">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="input-field cursor-pointer"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-forest-700">
                  Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="input-field cursor-pointer"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {LANGUAGE_LABELS[lang]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-forest-700">
                Narrator Name
              </label>
              <input
                type="text"
                value={narratorName}
                onChange={(e) => setNarratorName(e.target.value)}
                placeholder="Name shown with the story"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-forest-700">Visibility</label>
              <div className="flex gap-3">
                <VisibilityOption
                  active={visibility === 'private'}
                  onClick={() => setVisibility('private')}
                  title="Private"
                  desc="Only you can see and play this story"
                />
                <VisibilityOption
                  active={visibility === 'public'}
                  onClick={() => setVisibility('public')}
                  title="Public"
                  desc="Anyone in the library can listen"
                />
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={uploading || !title.trim()}
              className="btn-primary w-full"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-5 w-5" />
                  Save Story
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function VisibilityOption({
  active,
  onClick,
  title,
  desc,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  desc: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 rounded-2xl border-2 p-4 text-left transition-all ${
        active
          ? 'border-forest-500 bg-forest-50'
          : 'border-forest-100 bg-white hover:border-forest-300'
      }`}
    >
      <p className={`font-semibold ${active ? 'text-forest-700' : 'text-bark-800'}`}>{title}</p>
      <p className="mt-1 text-xs text-forest-500">{desc}</p>
    </button>
  );
}

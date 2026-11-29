import { useState, useRef, useCallback, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mic,
  MicOff,
  Square,
  Loader2,
  AlertCircle,
  ArrowLeft,
  Volume2,
  VolumeX,
  Save,
  Sparkles,
  RefreshCw,
  MessageCircle,
  Headphones,
  Key,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage, VOICE_LANGUAGES } from '@/context/LanguageContext';
import { useSpeechRecognition, isSpeechRecognitionSupported } from '@/hooks/useSpeechRecognition';
import { useSpeechSynthesis, loadVoices, splitIntoSentences } from '@/hooks/useSpeechSynthesis';
import { supabase } from '@/lib/supabase';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

const SUGGESTIONS: Record<string, string[]> = {
  telugu: ['ధైర్యమైన ఎలుగుబంటి కథ చెప్పు', 'అడవిలో ఒక మంత్రముగ్ధ చెట్టు గురించి', 'ఒక చిన్న పక్షి ఎగురుతుంది కథ'],
  hindi: ['एक बहादुर शेर की कहानी सुनाओ', 'जंगल में एक जादुई पेड़ के बारे में', 'एक छोटी चिड़िया की कहानी'],
  kannada: ['ಧೈರ್ಯಶಾಲಿ ಸಿಂಹದ ಕಥೆ ಹೇಳು', 'ಕಾಡಿನಲ್ಲಿ ಮಂತ್ರದ ಮರದ ಬಗ್ಗೆ', 'ಒಂದು ಸಣ್ಣ ಪಕ್ಷಿಯ ಕಥೆ'],
  english: ['Tell me a story about a brave lion', 'A magical tree in the forest', 'A little bird who learned to fly'],
};

export default function VoiceStory() {
  const { user } = useAuth();
  const { lang, langInfo, setLang } = useLanguage();
  const navigate = useNavigate();

  const [conversation, setConversation] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showApiKeyPrompt, setShowApiKeyPrompt] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [apiKeyStored, setApiKeyStored] = useState(false);

  const conversationRef = useRef<ChatMessage[]>([]);
  const langRef = useRef(lang);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    conversationRef.current = conversation;
  }, [conversation]);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  useEffect(() => {
    loadVoices();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversation, loading]);

  // Check if user has stored a local API key
  useEffect(() => {
    const stored = localStorage.getItem('ww_gemini_key');
    if (stored) {
      setApiKey(stored);
      setApiKeyStored(true);
    }
  }, []);

  // Speech synthesis with highlighting
  const {
    speaking,
    currentSentence,
    speak: speakText,
    stop: stopSpeaking,
  } = useSpeechSynthesis({
    lang: langInfo.bcp47,
  });

  // Generate story from text prompt
  const generateStory = useCallback(
    async (userText: string) => {
      if (!userText.trim()) return;
      setLoading(true);
      setError(null);

      const userMsg: ChatMessage = { role: 'user', text: userText };
      const newHistory = [...conversationRef.current, userMsg];
      conversationRef.current = newHistory;
      setConversation(newHistory);

      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        };

        // If user stored a local API key, pass it to the edge function
        const localKey = localStorage.getItem('ww_gemini_key');
        if (localKey) {
          headers['X-Gemini-Key'] = localKey;
        }

        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-story`,
          {
            method: 'POST',
            headers,
            body: JSON.stringify({
              prompt: userText,
              language: langRef.current,
              mode: 'interactive',
              ageGroup: '6-8',
              duration: 'short',
              conversation: conversationRef.current
                .filter((m) => m.role === 'user' || m.role === 'assistant')
                .slice(0, -1) // exclude the just-added user message since it's also passed as prompt
                .map((m) => ({ role: m.role, text: m.text })),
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

        const aiMsg: ChatMessage = { role: 'assistant', text: data.story };
        const updated = [...newHistory, aiMsg];
        conversationRef.current = updated;
        setConversation(updated);

        // Auto-narrate the response
        speakText(data.story);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Could not generate a story right now. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    },
    [speakText]
  );

  // Speech recognition — auto-submit on final result
  const {
    listening,
    transcript,
    interimTranscript,
    error: recognitionError,
    start: startListening,
    stop: stopListening,
    finish: finishListening,
    setError: setRecognitionError,
  } = useSpeechRecognition({
    lang: langInfo.bcp47,
    onFinalResult: (text) => {
      // Auto-submit when user pauses
      generateStory(text);
    },
  });

  function handleMicClick() {
    if (listening) {
      finishListening();
    } else {
      // Stop any ongoing narration when user starts speaking
      if (speaking) stopSpeaking();
      setRecognitionError(null);
      startListening();
    }
  }

  function handleStopSpeaking() {
    stopSpeaking();
  }

  function handleNewConversation() {
    stopSpeaking();
    stopListening();
    setConversation([]);
    conversationRef.current = [];
    setError(null);
    setSaved(false);
  }

  function handleSaveApiKey() {
    if (apiKey.trim()) {
      localStorage.setItem('ww_gemini_key', apiKey.trim());
      setApiKeyStored(true);
      setShowApiKeyPrompt(false);
      setError(null);
    }
  }

  function handleRemoveApiKey() {
    localStorage.removeItem('ww_gemini_key');
    setApiKey('');
    setApiKeyStored(false);
  }

  async function handleSaveStory() {
    if (!user) {
      navigate('/signin');
      return;
    }
    if (conversation.length === 0) return;

    setSaving(true);
    const fullStory = conversation.map((m) => m.text).join('\n\n');
    const firstPrompt = conversation[0]?.text || 'Voice Story';

    try {
      const { error: dbError } = await supabase.from('stories').insert({
        user_id: user.id,
        title: firstPrompt.slice(0, 80),
        description: `Interactive voice story in ${langInfo.label}.`,
        category: 'adventure',
        language: lang as any,
        narrator_name: 'AI Storyteller',
        audio_url: '',
        duration_seconds: 0,
        visibility: 'private',
        is_ai_generated: true,
        ai_text: fullStory,
      });

      if (dbError) throw dbError;
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save story.');
    } finally {
      setSaving(false);
    }
  }

  const supported = isSpeechRecognitionSupported();
  const suggestions = SUGGESTIONS[lang] || SUGGESTIONS.english;

  // Get the current assistant message sentences for highlighting
  const lastAssistantIdx = [...conversation].reverse().findIndex((m) => m.role === 'assistant');
  const assistantMsgIdx = lastAssistantIdx >= 0 ? conversation.length - 1 - lastAssistantIdx : -1;
  const lastAssistantText = assistantMsgIdx >= 0 ? conversation[assistantMsgIdx].text : '';
  const sentences = speaking && lastAssistantText ? splitIntoSentences(lastAssistantText) : [];

  return (
    <div className="animate-fade-in mx-auto max-w-3xl px-4 py-8 sm:px-6">
      {/* Back link */}
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-forest-600 hover:text-forest-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>

      {/* Header */}
      <div className="mb-6">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-700">
          <Sparkles className="h-4 w-4" />
          Voice-to-Voice Interactive Storytelling
        </div>
        <h1 className="font-serif text-3xl font-bold text-bark-800 sm:text-4xl">
          Speak to Tell a Story
        </h1>
        <p className="mt-2 text-forest-500">
          Talk to the AI storyteller in your own voice and language. The AI responds aloud —
          interrupt anytime to steer the story.
        </p>
      </div>

      {/* API Key notice */}
      {!apiKeyStored && (
        <div className="mb-4 flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center gap-3">
            <Key className="h-5 w-5 shrink-0 text-amber-600" />
            <p className="text-sm text-amber-800">
              Add your Gemini API key for AI-powered stories. Without it, a built-in template story is used.
            </p>
          </div>
          <button onClick={() => setShowApiKeyPrompt(true)} className="btn-secondary shrink-0 text-xs">
            Add Key
          </button>
        </div>
      )}
      {apiKeyStored && (
        <div className="mb-4 flex items-center justify-between rounded-2xl border border-forest-200 bg-forest-50 p-3">
          <p className="flex items-center gap-2 text-sm text-forest-700">
            <Key className="h-4 w-4" />
            API key configured
          </p>
          <button onClick={handleRemoveApiKey} className="text-xs font-semibold text-forest-500 hover:underline">
            Remove
          </button>
        </div>
      )}

      {/* API Key modal */}
      {showApiKeyPrompt && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-bark-900/40 p-4" onClick={() => setShowApiKeyPrompt(false)}>
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                <Key className="h-5 w-5" />
              </div>
              <h2 className="font-serif text-xl font-bold text-bark-800">Add Gemini API Key</h2>
            </div>
            <p className="mb-4 text-sm text-forest-500">
              Get a free key from Google AI Studio (aistudio.google.com). It's stored only in your browser and sent securely to the AI.
            </p>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIza..."
              className="input-field mb-4"
            />
            <div className="flex gap-2">
              <button onClick={handleSaveApiKey} disabled={!apiKey.trim()} className="btn-primary flex-1 text-sm">
                Save Key
              </button>
              <button onClick={() => setShowApiKeyPrompt(false)} className="btn-secondary text-sm">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Language selector */}
      <div className="mb-6 card flex items-center gap-3 p-4">
        <span className="text-sm font-semibold text-forest-700">Language:</span>
        <div className="flex flex-wrap gap-2">
          {VOICE_LANGUAGES.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                if (listening) stopListening();
                if (speaking) stopSpeaking();
                setLang(l.code);
              }}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                lang === l.code
                  ? 'bg-forest-600 text-cream-50 shadow-md'
                  : 'bg-forest-50 text-forest-700 hover:bg-forest-100'
              }`}
            >
              {l.script}
            </button>
          ))}
        </div>
      </div>

      {/* Errors */}
      {(error || recognitionError) && (
        <div className="mb-4 flex items-start gap-2 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error || recognitionError}</span>
        </div>
      )}

      {/* Browser support warning */}
      {!supported && (
        <div className="mb-4 flex items-start gap-2 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Voice input isn't supported in this browser.</p>
            <p className="mt-1">Please use Chrome, Edge, or Safari for voice recognition. You can still type your story prompt below.</p>
          </div>
        </div>
      )}

      {/* Conversation area */}
      <div ref={scrollRef} className="mb-4 max-h-[400px] space-y-4 overflow-y-auto rounded-3xl border border-forest-100 bg-white p-5">
        {conversation.length === 0 && !loading && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-forest-100 text-forest-500">
              <MessageCircle className="h-8 w-8" />
            </div>
            <p className="font-serif text-lg font-bold text-bark-800">Start the conversation</p>
            <p className="mt-1 max-w-sm text-sm text-forest-500">
              Tap the microphone and tell the AI what story you'd like to hear. Or try one of these:
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => generateStory(s)}
                  className="rounded-full bg-forest-50 px-3 py-1.5 text-xs font-medium text-forest-600 transition-all hover:bg-forest-100"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {conversation.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                msg.role === 'user'
                  ? 'bg-forest-600 text-cream-50'
                  : 'bg-cream-100 text-bark-800'
              }`}
            >
              {msg.role === 'assistant' && i === assistantMsgIdx && speaking ? (
                <p className="font-serif text-base leading-relaxed whitespace-pre-wrap">
                  {sentences.map((s, si) => (
                    <span
                      key={si}
                      className={`transition-colors duration-300 ${
                        si === currentSentence
                          ? 'bg-amber-200 rounded px-0.5 font-semibold'
                          : si < currentSentence
                            ? 'text-forest-400'
                            : ''
                      }`}
                    >
                      {s}{' '}
                    </span>
                  ))}
                </p>
              ) : (
                <p className={`font-serif text-base leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user' ? '' : ''
                }`}>
                  {msg.text}
                </p>
              )}
              <div className={`mt-1.5 flex items-center gap-1.5 text-xs ${
                msg.role === 'user' ? 'text-forest-200' : 'text-forest-400'
              }`}>
                {msg.role === 'user' ? (
                  <>
                    <Mic className="h-3 w-3" /> You
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3 w-3" /> AI Storyteller
                  </>
                )}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="flex items-center gap-3 rounded-2xl bg-cream-100 px-4 py-3 text-bark-800">
              <Loader2 className="h-5 w-5 animate-spin text-forest-500" />
              <span className="font-serif text-sm">The storyteller is weaving your tale...</span>
              <div className="flex items-end gap-0.5">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="wave-bar h-4" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Live transcript */}
      {listening && (transcript || interimTranscript) && (
        <div className="mb-4 rounded-2xl border-2 border-forest-300 bg-forest-50 p-4">
          <p className="mb-1 text-xs font-semibold text-forest-400">Live transcript:</p>
          <p className="text-bark-800">
            <span className="font-semibold">{transcript}</span>
            <span className="text-forest-400">{interimTranscript}</span>
          </p>
        </div>
      )}

      {/* Mic button + controls */}
      <div className="sticky bottom-24 z-30 flex flex-col items-center gap-4">
        <div className="flex items-center gap-3">
          {/* Stop speaking button */}
          {speaking && (
            <button
              onClick={handleStopSpeaking}
              className="flex items-center gap-2 rounded-full bg-red-500 px-5 py-3 font-semibold text-white shadow-lg transition-all hover:bg-red-600 active:scale-95 animate-fade-in"
            >
              <Square className="h-5 w-5 fill-current" />
              Stop Speaking
            </button>
          )}

          {/* Main mic button */}
          <button
            onClick={handleMicClick}
            disabled={!supported || loading}
            className={`group relative flex h-20 w-20 items-center justify-center rounded-full shadow-2xl transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 ${
              listening
                ? 'bg-red-500 text-white'
                : 'bg-gradient-to-br from-forest-500 to-forest-700 text-cream-50 hover:scale-105'
            }`}
            aria-label={listening ? 'Stop speaking' : 'Speak to tell a story'}
          >
            {listening && (
              <>
                <span className="absolute inset-0 rounded-full bg-red-400/40 animate-ping" />
                <span className="absolute -inset-2 rounded-full border-2 border-red-300/50 animate-pulse" />
              </>
            )}
            {listening ? (
              <MicOff className="relative h-8 w-8" />
            ) : (
              <Mic className="relative h-8 w-8" />
            )}
          </button>

          {/* New conversation */}
          {conversation.length > 0 && !listening && !speaking && !loading && (
            <button
              onClick={handleNewConversation}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-forest-600 shadow-lg transition-all hover:bg-cream-100 active:scale-95"
              aria-label="Start new conversation"
            >
              <RefreshCw className="h-5 w-5" />
            </button>
          )}
        </div>

        <p className="text-center text-sm font-semibold text-forest-600">
          {listening
            ? 'Listening... speak your story (auto-submits when you pause)'
            : speaking
              ? 'Narrating story... tap mic to interrupt and steer'
              : loading
                ? 'Generating story...'
                : 'Tap the mic and speak to tell a story'}
        </p>
      </div>

      {/* Action buttons */}
      {conversation.length > 0 && !loading && !listening && !speaking && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {!speaking && (
            <button
              onClick={() => {
                const last = [...conversation].reverse().find((m) => m.role === 'assistant');
                if (last) speakText(last.text);
              }}
              className="btn-secondary text-sm"
            >
              <Volume2 className="h-4 w-4" />
              Replay Last
            </button>
          )}
          {user && !saved && (
            <button onClick={handleSaveStory} disabled={saving} className="btn-primary text-sm">
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Story
                </>
              )}
            </button>
          )}
          {saved && (
            <span className="flex items-center gap-2 rounded-full bg-forest-100 px-4 py-2 text-sm font-semibold text-forest-700">
              <Save className="h-4 w-4" />
              Saved to dashboard!
            </span>
          )}
          {!user && (
            <Link to="/signup" className="btn-primary text-sm">
              Sign up to save
            </Link>
          )}
        </div>
      )}

      {/* Speaking wave indicator */}
      {speaking && (
        <div className="mt-4 flex items-center justify-center gap-2 text-sm text-forest-600">
          <Headphones className="h-4 w-4" />
          <div className="flex items-end gap-1">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="wave-bar h-4" style={{ animationDelay: `${i * 0.12}s` }} />
            ))}
          </div>
          Narrating in {langInfo.label}...
        </div>
      )}
    </div>
  );
}

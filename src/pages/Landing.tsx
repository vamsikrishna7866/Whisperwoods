import { Link } from 'react-router-dom';
import {
  Mic,
  Sparkles,
  Library,
  Heart,
  Globe,
  Shield,
  Play,
  ArrowRight,
  Quote,
  Users,
  Headphones,
  AudioLines,
} from 'lucide-react';

const languages = [
  { script: 'తెలుగు', name: 'Telugu' },
  { script: 'हिंदी', name: 'Hindi' },
  { script: 'ಕನ್ನಡ', name: 'Kannada' },
  { script: 'English', name: 'English' },
];

const categories = [
  { emoji: '🌙', label: 'Bedtime', desc: 'Soothing tales for sweet dreams' },
  { emoji: '🦊', label: 'Moral Stories', desc: 'Timeless lessons and values' },
  { emoji: '🌳', label: 'Folk Tales', desc: 'Cultural heritage from the roots' },
  { emoji: '🐾', label: 'Panchatantra', desc: 'Ancient wisdom through animals' },
  { emoji: '✨', label: 'Mythology', desc: 'Gods, heroes and epics' },
  { emoji: '🧭', label: 'Adventure', desc: 'Thrilling journeys and quests' },
];

export default function Landing() {
  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute left-1/4 top-10 h-72 w-72 rounded-full bg-forest-200/40 blur-3xl" />
          <div className="absolute right-1/4 top-40 h-96 w-96 rounded-full bg-amber-200/30 blur-3xl" />
        </div>

        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:py-32">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="animate-slide-up">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-forest-100 px-4 py-2 text-sm font-semibold text-forest-700">
                <Sparkles className="h-4 w-4" />
                Preserving family voices, one story at a time
              </div>
              <h1 className="font-serif text-4xl font-bold leading-tight text-bark-800 sm:text-5xl lg:text-6xl">
                Every Voice Has a Story.
                <br />
                <span className="bg-gradient-to-r from-forest-600 to-amber-500 bg-clip-text text-transparent">
                  Every Story Deserves to Live Forever.
                </span>
              </h1>
              <p className="mt-6 max-w-lg text-lg text-forest-600">
                WhisperWoods reconnects generations through voice. Grandparents record stories in
                their own voice and native language. Children listen anytime, anywhere.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/voice" className="btn-accent">
                  <AudioLines className="h-5 w-5" />
                  Talk to the Storyteller
                </Link>
                <Link to="/library" className="btn-primary">
                  <Library className="h-5 w-5" />
                  Explore Stories
                </Link>
                <Link to="/record" className="btn-secondary">
                  <Mic className="h-5 w-5" />
                  Record a Story
                </Link>
              </div>

              {/* Language badges */}
              <div className="mt-10">
                <p className="mb-3 text-sm font-semibold text-forest-400">Now supporting</p>
                <div className="flex flex-wrap gap-3">
                  {languages.map((lang) => (
                    <span
                      key={lang.name}
                      className="rounded-full border border-forest-200 bg-white px-4 py-2 text-sm font-semibold text-forest-700 shadow-sm"
                    >
                      {lang.script} <span className="text-forest-400">· {lang.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Hero visual */}
            <div className="relative animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <div className="relative rounded-[2.5rem] border border-forest-100 bg-gradient-to-br from-forest-50 to-cream-100 p-8 shadow-2xl">
                {/* Mock story player */}
                <div className="rounded-3xl bg-white p-6 shadow-xl">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-forest-500 to-forest-700 text-3xl text-cream-50">
                      🌙
                    </div>
                    <div>
                      <p className="font-serif text-lg font-bold text-bark-800">
                        The Tortoise and the Hare
                      </p>
                      <p className="text-sm text-forest-500">by Grandmother Lakshmi</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-end justify-center gap-1 h-12">
                    {[40, 70, 50, 90, 60, 80, 45, 65, 35, 55, 75, 50].map((h, i) => (
                      <div
                        key={i}
                        className="wave-bar h-full"
                        style={{
                          height: `${h}%`,
                          animationDelay: `${i * 0.1}s`,
                        }}
                      />
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs text-forest-400">
                    <span>2:15</span>
                    <span className="flex items-center gap-1 font-semibold text-forest-600">
                      <Play className="h-3 w-3" /> Now Playing
                    </span>
                    <span>5:30</span>
                  </div>
                </div>

                {/* Floating cards */}
                <div className="absolute -left-4 -top-4 rounded-2xl bg-white p-3 shadow-lg animate-float">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                      <Heart className="h-4 w-4 fill-current" />
                    </div>
                    <span className="text-xs font-bold text-bark-800">1,243 listeners</span>
                  </div>
                </div>
                <div
                  className="absolute -bottom-4 -right-4 rounded-2xl bg-white p-3 shadow-lg animate-float"
                  style={{ animationDelay: '1s' }}
                >
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-forest-100 text-forest-600">
                      <Globe className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-bold text-bark-800">4 languages</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Voice-to-voice feature banner */}
      <section className="bg-gradient-to-br from-forest-700 to-forest-900 py-16 text-cream-50">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-4 py-2 text-sm font-semibold text-amber-300">
            <AudioLines className="h-4 w-4" />
            New: Voice-to-Voice Interactive Storytelling
          </div>
          <h2 className="font-serif text-3xl font-bold sm:text-4xl">
            Just Speak. The AI Listens and Tells Stories Aloud.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-forest-100">
            Tap the microphone, speak in Telugu, Hindi, Kannada or English — the AI storyteller
            responds aloud in your language. Interrupt anytime to steer the adventure.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {['తెలుగు', 'हिंदी', 'ಕನ್ನಡ', 'English'].map((l) => (
              <span
                key={l}
                className="rounded-full border border-cream-50/20 bg-cream-50/10 px-4 py-2 text-sm font-semibold"
              >
                {l}
              </span>
            ))}
          </div>
          <Link to="/voice" className="btn-accent mt-8">
            <Mic className="h-5 w-5" />
            Try Voice Storytelling
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-12 text-center">
            <h2 className="font-serif text-3xl font-bold text-bark-800 sm:text-4xl">
              How WhisperWoods Works
            </h2>
            <p className="mt-3 text-forest-500">Three simple ways to bring stories to life</p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                icon: Mic,
                title: 'Record Your Voice',
                desc: 'Grandparents and parents record stories directly in the app, preserving their natural voice and accent.',
                color: 'bg-forest-100 text-forest-700',
              },
              {
                icon: Sparkles,
                title: 'Generate AI Stories',
                desc: 'Want a new adventure? Describe it in your words and let AI craft a child-friendly story in seconds.',
                color: 'bg-amber-100 text-amber-700',
              },
              {
                icon: Headphones,
                title: 'Listen Anytime',
                desc: 'Children enjoy bedtime, moral and adventure stories anytime — in the voices of their loved ones.',
                color: 'bg-cream-200 text-bark-800',
              },
            ].map((step, i) => (
              <div
                key={i}
                className="group relative rounded-3xl border border-forest-50 bg-cream-50 p-8 transition-all hover:shadow-xl hover:shadow-forest-900/5"
              >
                <div className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${step.color}`}>
                  <step.icon className="h-7 w-7" />
                </div>
                <h3 className="mb-2 font-serif text-xl font-bold text-bark-800">{step.title}</h3>
                <p className="text-sm leading-relaxed text-forest-600">{step.desc}</p>
                <span className="absolute right-6 top-6 font-serif text-5xl font-bold text-forest-100">
                  {i + 1}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-cream-100 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-12 text-center">
            <h2 className="font-serif text-3xl font-bold text-bark-800 sm:text-4xl">
              Stories for Every Mood
            </h2>
            <p className="mt-3 text-forest-500">Explore a growing library across categories</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.label}
                to="/library"
                className="group flex items-center gap-4 rounded-2xl border border-forest-100 bg-white p-5 transition-all hover:shadow-lg hover:shadow-forest-900/5"
              >
                <span className="text-4xl">{cat.emoji}</span>
                <div>
                  <h3 className="font-serif text-lg font-bold text-bark-800 group-hover:text-forest-700">
                    {cat.label}
                  </h3>
                  <p className="text-sm text-forest-500">{cat.desc}</p>
                </div>
                <ArrowRight className="ml-auto h-5 w-5 text-forest-300 transition-transform group-hover:translate-x-1 group-hover:text-forest-600" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Quote */}
      <section className="bg-forest-700 py-20 text-cream-50">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <Quote className="mx-auto mb-6 h-12 w-12 text-amber-400" />
          <p className="font-serif text-2xl italic leading-relaxed sm:text-3xl">
            "When my grandmother passed, her stories went with her. Now, my daughter can hear her
            voice every night before bed."
          </p>
          <p className="mt-6 text-forest-200">— A WhisperWoods family</p>
        </div>
      </section>

      {/* Values */}
      <section className="bg-cream-50 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="rounded-3xl bg-white p-8 shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-forest-100 text-forest-600">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="mb-2 font-serif text-xl font-bold text-bark-800">
                Real Human Voices First
              </h3>
              <p className="text-sm leading-relaxed text-forest-600">
                We preserve the narrator's original voice without replacing it with AI. Every cough,
                laugh and warmth stays exactly as it was recorded.
              </p>
            </div>
            <div className="rounded-3xl bg-white p-8 shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="mb-2 font-serif text-xl font-bold text-bark-800">
                Safe for Children
              </h3>
              <p className="text-sm leading-relaxed text-forest-600">
                Recordings are private by default. Parental controls, age-appropriate filtering and
                content moderation keep every child's experience safe.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-forest-600 to-forest-800 py-20 text-center text-cream-50">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl">
            Start Preserving Your Family's Stories Today
          </h2>
          <p className="mt-4 text-forest-100">
            Join WhisperWoods and give your children the gift of growing up hearing their
            grandparents' voices.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/signup" className="btn-accent">
              Create Free Account
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              to="/library"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-cream-50/30 px-6 py-3 font-semibold text-cream-50 transition-all hover:bg-cream-50/10"
            >
              Browse Library
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

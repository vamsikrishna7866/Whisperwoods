import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Mic,
  Library,
  Sparkles,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Heart,
  AudioLines,
  ChevronDown,
  Globe,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage, VOICE_LANGUAGES } from '@/context/LanguageContext';

export default function Navbar() {
  const { user, profile, signOut } = useAuth();
  const { lang, langInfo, setLang } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const navItems = [
    { to: '/library', label: 'Library', icon: Library },
    { to: '/voice', label: 'Voice Story', icon: AudioLines },
    { to: '/create', label: 'AI Story', icon: Sparkles },
    { to: '/record', label: 'Record', icon: Mic },
  ];

  if (user) {
    navItems.push({ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard });
  }

  function handleSignOut() {
    signOut();
    navigate('/');
    setMobileOpen(false);
  }

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 border-b border-forest-100 bg-cream-50/90 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2" onClick={() => setMobileOpen(false)}>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-forest-500 to-forest-700 text-cream-50 shadow-lg">
            <Mic className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-serif text-xl font-bold text-forest-700">WhisperWoods</span>
            <span className="text-[10px] font-medium text-forest-400">Every Voice Has a Story</span>
          </div>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                isActive(item.to)
                  ? 'bg-forest-600 text-cream-50 shadow-md'
                  : 'text-forest-700 hover:bg-forest-100'
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </div>

        {/* Right side: language selector + auth */}
        <div className="flex items-center gap-2">
          {/* Language selector */}
          <div className="relative hidden sm:block">
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-1.5 rounded-full border border-forest-200 bg-white px-3 py-2 text-sm font-semibold text-forest-700 shadow-sm transition-all hover:bg-forest-50"
              aria-label="Select language"
            >
              <Globe className="h-4 w-4 text-forest-500" />
              <span className="max-w-[80px] truncate">{langInfo.script}</span>
              <ChevronDown className={`h-3 w-3 transition-transform ${langOpen ? 'rotate-180' : ''}`} />
            </button>
            {langOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setLangOpen(false)} />
                <div className="absolute right-0 top-full z-20 mt-2 w-48 overflow-hidden rounded-2xl border border-forest-100 bg-white shadow-xl animate-slide-up">
                  {VOICE_LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => {
                        setLang(l.code);
                        setLangOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold transition-colors ${
                        lang === l.code
                          ? 'bg-forest-50 text-forest-700'
                          : 'text-bark-800 hover:bg-cream-50'
                      }`}
                    >
                      <span className="text-lg">{l.flag}</span>
                      <div className="flex flex-col">
                        <span>{l.script}</span>
                        <span className="text-[10px] font-normal text-forest-400">{l.label}</span>
                      </div>
                      {lang === l.code && (
                        <span className="ml-auto h-2 w-2 rounded-full bg-forest-500" />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Auth buttons (desktop) */}
          <div className="hidden items-center gap-2 md:flex">
            {user ? (
              <>
                <Link
                  to="/favorites"
                  className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-forest-700 transition-all hover:bg-forest-100"
                >
                  <Heart className="h-4 w-4" />
                </Link>
                <div className="flex items-center gap-2 rounded-full bg-forest-50 py-1 pl-1 pr-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-forest-600 text-sm font-bold text-cream-50">
                    {profile?.display_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="max-w-[100px] truncate text-sm font-semibold text-forest-700">
                    {profile?.display_name || user.email}
                  </span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="rounded-full p-2 text-forest-600 transition-colors hover:bg-forest-100"
                  aria-label="Sign out"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              <>
                <Link to="/signin" className="btn-ghost text-sm">
                  Sign In
                </Link>
                <Link to="/signup" className="btn-primary text-sm">
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="rounded-lg p-2 text-forest-700 lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-forest-100 bg-cream-50 px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-2">
            {/* Language selector (mobile) */}
            <div className="mb-2">
              <p className="mb-2 px-4 text-xs font-semibold text-forest-400">Language</p>
              <div className="flex flex-wrap gap-2 px-2">
                {VOICE_LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      setLang(l.code);
                      setMobileOpen(false);
                    }}
                    className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-all ${
                      lang === l.code
                        ? 'bg-forest-600 text-cream-50'
                        : 'bg-forest-50 text-forest-700'
                    }`}
                  >
                    {l.script}
                  </button>
                ))}
              </div>
            </div>

            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all ${
                  isActive(item.to)
                    ? 'bg-forest-600 text-cream-50'
                    : 'text-forest-700 hover:bg-forest-100'
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link
                  to="/favorites"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-forest-700 hover:bg-forest-100"
                >
                  <Heart className="h-5 w-5" />
                  Favorites
                </Link>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-5 w-5" />
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link
                  to="/signin"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary flex-1 text-sm"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary flex-1 text-sm"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

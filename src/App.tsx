import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { FullSetupScreen } from '@/components/SetupBanner';
import { isSupabaseConfigured } from '@/lib/supabase';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { PlayerProvider } from '@/context/PlayerContext';
import { LanguageProvider } from '@/context/LanguageContext';
import Navbar from '@/components/Navbar';
import Landing from '@/pages/Landing';
import Auth from '@/pages/Auth';
import Library from '@/pages/Library';
import Record from '@/pages/Record';
import CreateStory from '@/pages/CreateStory';
import VoiceStory from '@/pages/VoiceStory';
import Dashboard from '@/pages/Dashboard';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-forest-500">
          <div className="h-10 w-10 animate-spin rounded-full border-3 border-forest-200 border-t-forest-600" />
          <p className="text-sm font-semibold">Loading...</p>
        </div>
      </div>
    );
  }
  if (!user) return <Navigate to="/signin" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/signin" element={<Auth mode="signin" />} />
      <Route path="/signup" element={<Auth mode="signup" />} />
      <Route path="/library" element={<Library />} />
      <Route path="/voice" element={<VoiceStory />} />
      <Route path="/create" element={<CreateStory />} />
      <Route
        path="/record"
        element={
          <ProtectedRoute>
            <Record />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/favorites"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  if (!isSupabaseConfigured) {
    return <FullSetupScreen />;
  }

  return (
    <AuthProvider>
      <LanguageProvider>
        <PlayerProvider>
          <BrowserRouter>
            <div className="flex min-h-screen flex-col bg-cream-50">
              <Navbar />
              <main className="flex-1 pb-24">
                <AppRoutes />
              </main>
              <footer className="border-t border-forest-100 bg-forest-50 py-8 text-center text-sm text-forest-500">
                <p className="font-serif font-semibold text-forest-700">WhisperWoods</p>
                <p className="mt-1">Every Voice Has a Story. Every Story Deserves to Live Forever.</p>
              </footer>
            </div>
          </BrowserRouter>
        </PlayerProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}

import { Database, ExternalLink, Copy, Check } from 'lucide-react';
import { useState } from 'react';

export function SetupBanner() {
  const [copied, setCopied] = useState(false);

  function copyEnv() {
    navigator.clipboard.writeText(
      'VITE_SUPABASE_URL=https://your-project-ref.supabase.co\nVITE_SUPABASE_ANON_KEY=your-anon-key'
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="card overflow-hidden shadow-xl">
        <div className="bg-forest-600 p-6 text-cream-50">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-cream-50/20">
            <Database className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-2xl font-bold">WhisperWoods needs a database connection</h1>
          <p className="mt-2 text-sm text-forest-100">
            The app runs, but no Supabase credentials were found. This happens when the project was
            cloned from GitHub, because the `.env` file is never committed for security.
          </p>
        </div>

        <div className="p-6">
          <h2 className="mb-4 font-serif text-lg font-bold text-bark-800">How to fix it</h2>
          <ol className="space-y-4">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest-100 text-xs font-bold text-forest-700">
                1
              </span>
              <div>
                <p className="text-sm font-semibold text-bark-800">
                  Create a free project at supabase.com
                </p>
                <p className="mt-1 text-sm text-forest-500">
                  Then run the database migration in{' '}
                  <code className="rounded bg-forest-50 px-1.5 py-0.5 text-xs">
                    supabase/migrations/
                  </code>{' '}
                  via the Supabase SQL editor.
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest-100 text-xs font-bold text-forest-700">
                2
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-bark-800">Create a .env file</p>
                <p className="mt-1 text-sm text-forest-500">
                  Copy{' '}
                  <code className="rounded bg-forest-50 px-1.5 py-0.5 text-xs">.env.example</code>{' '}
                  to{' '}
                  <code className="rounded bg-forest-50 px-1.5 py-0.5 text-xs">.env</code> and fill
                  in your project URL and anon key from the Supabase dashboard.
                </p>
                <button
                  onClick={copyEnv}
                  className="mt-2 inline-flex items-center gap-2 rounded-full bg-forest-50 px-3 py-1.5 text-xs font-semibold text-forest-700 hover:bg-forest-100"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy template
                    </>
                  )}
                </button>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest-100 text-xs font-bold text-forest-700">
                3
              </span>
              <div>
                <p className="text-sm font-semibold text-bark-800">Restart the dev server</p>
                <p className="mt-1 text-sm text-forest-500">
                  Stop the server, then run{' '}
                  <code className="rounded bg-forest-50 px-1.5 py-0.5 text-xs">npm run dev</code>{' '}
                  again. The app will pick up your credentials.
                </p>
              </div>
            </li>
          </ol>

          <a
            href="https://supabase.com/docs/guides/getting-started"
            target="_blank"
            rel="noreferrer"
            className="btn-secondary mt-6 w-full text-sm"
          >
            Supabase Getting Started
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}

export function FullSetupScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-cream-50 to-forest-50">
      <SetupBanner />
    </div>
  );
}

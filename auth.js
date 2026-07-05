import { useEffect, useState } from 'react';
import { loginWith, fetchAvailableProviders } from '../lib/auth';

const PROVIDERS = [
  { id: 'google', label: 'Continue with Google' },
  { id: 'microsoft', label: 'Continue with Microsoft' },
];

export default function Login() {
  const [available, setAvailable] = useState({ google: false, microsoft: false });

  useEffect(() => {
    fetchAvailableProviders().then(setAvailable);
  }, []);

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-sand via-clay to-sand relative overflow-hidden">
      {/* ambient orange glow, echoing the reference art */}
      <div className="absolute -bottom-40 -right-20 w-[420px] h-[420px] rounded-full bg-ember/50 blur-[100px]" />
      <div className="absolute top-10 left-10 w-64 h-64 rounded-full bg-white/40 blur-[80px]" />

      <div className="relative w-full max-w-sm mx-4 rounded-[28px] bg-glass backdrop-blur-xl border border-white/60 shadow-soft p-8">
        <div className="flex items-center justify-between mb-10">
          <span className="font-display text-lg tracking-tight text-ink">Sonic Lab</span>
          <span className="text-xs uppercase tracking-widest text-ink/50">Sign up</span>
        </div>

        <h1 className="font-display text-3xl text-ink mb-8">Log in</h1>

        <div className="space-y-3">
          {PROVIDERS.map((p) => (
            <button
              key={p.id}
              onClick={() => loginWith(p.id)}
              disabled={!available[p.id]}
              className="w-full flex items-center justify-center gap-2 rounded-full bg-white/80 hover:bg-white transition-colors py-3 text-sm font-medium text-ink disabled:opacity-40 disabled:cursor-not-allowed"
              title={!available[p.id] ? `${p.label} isn't configured on this server yet` : undefined}
            >
              {p.label}
            </button>
          ))}
        </div>

        <p className="text-[11px] leading-relaxed text-ink/50 mt-6 text-center">
          Grayed-out buttons mean that provider hasn't been connected on the
          backend yet — see the README for setup.
        </p>

        <div className="mt-8 rounded-2xl bg-ink text-sand px-5 py-4 flex items-center justify-between">
          <div>
            <p className="font-display text-lg leading-tight">Your ears,</p>
            <p className="font-display text-lg leading-tight text-ember">tuned right.</p>
          </div>
          <span className="text-2xl">🎧</span>
        </div>
      </div>
    </div>
  );
}

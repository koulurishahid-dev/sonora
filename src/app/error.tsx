'use client';

import React, { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error boundary caught:', error);
  }, [error]);

  return (
    <main className="min-h-screen w-full bg-[#07070A] text-[#F8FAFC] flex flex-col items-center justify-center px-6 text-center">
      <div className="max-w-md space-y-5 bg-[#111117] border border-white/10 rounded-2xl p-6 shadow-2xl">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-rose-400">
          Playback Sanctuary Interrupted
        </p>
        <h1 className="text-2xl font-extrabold">Something went wrong</h1>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          {error.message || 'An unexpected error occurred while rendering NAA PAATALU.'}
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="px-4 py-2 rounded-xl bg-[#A78BFA] text-[#07070A] font-bold text-sm hover:bg-[#C4B5FD] transition-colors"
          >
            Try Again
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-xl bg-white/10 text-white font-semibold text-sm hover:bg-white/15 transition-colors"
          >
            Reload App
          </button>
        </div>
      </div>
    </main>
  );
}

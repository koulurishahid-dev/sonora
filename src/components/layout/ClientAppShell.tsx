'use client';

import React, { Component, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

class ShellErrorBoundary extends Component<
  { children: React.ReactNode; onReset: () => void },
  { hasError: boolean; errorMessage: string }
> {
  constructor(props: { children: React.ReactNode; onReset: () => void }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMessage: error?.message || 'Initialization failed' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050309] text-white px-6 text-center">
          <div className="max-w-sm w-full bg-[#111117] border border-white/10 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#F8FAFC]">Unable to start NAA PAATALU</h2>
            <p className="text-xs text-[#CBD5E1]">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                this.props.onReset();
              }}
              className="px-4 py-2 rounded-lg bg-[#A78BFA] text-[#07070A] font-bold text-xs hover:bg-[#C4B5FD] transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function FastAppLoader({ onRetry }: { onRetry?: () => void }) {
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTimedOut(true);
    }, 8000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050309] text-white select-none px-6"
    >
      <div className="relative z-10 flex flex-col items-center max-w-sm w-full text-center">
        <div className="relative mb-6 flex items-center justify-center">
          <img
            src="/logo.png"
            alt="NAA PAATALU"
            width={256}
            height={85}
            className="w-64 max-w-[80vw] h-auto object-contain relative z-10 drop-shadow-[0_0_30px_rgba(168,85,247,0.65)]"
          />
        </div>

        {!timedOut ? (
          <>
            <div className="w-48 sm:w-56 h-1.5 bg-[#171126] rounded-full overflow-hidden border border-[#302744] shadow-inner mb-3">
              <div className="h-full bg-gradient-to-r from-[#7026B9] via-[#A855F7] to-[#8BE9FF] rounded-full animate-loader-fast shadow-[0_0_12px_#A855F7]" />
            </div>
            <p className="text-xs text-[#D8B4FE] font-medium tracking-wider">
              Entering Music Sanctuary
            </p>
            <span className="text-[11px] text-[#CBD5E1] mt-1 font-mono">
              320kbps AAC Audio • Local Device Library
            </span>
          </>
        ) : (
          <div className="space-y-3 mt-2 bg-[#111117] border border-white/10 rounded-xl p-4 w-full">
            <p className="text-xs text-rose-300 font-semibold">
              Taking longer than expected to load your music library.
            </p>
            <button
              type="button"
              onClick={onRetry || (() => window.location.reload())}
              className="px-4 py-2 rounded-lg bg-[#A78BFA] text-[#07070A] font-bold text-xs hover:bg-[#C4B5FD] transition-colors"
            >
              Retry Loading
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const AppLayout = dynamic(
  () => import('@/components/layout/AppLayout').then(mod => mod.AppLayout),
  {
    ssr: false,
    loading: () => <FastAppLoader />,
  }
);

export function ClientAppShell() {
  const [mountKey, setMountKey] = useState(0);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return <FastAppLoader onRetry={() => setMountKey(k => k + 1)} />;
  }

  return (
    <ShellErrorBoundary onReset={() => setMountKey(k => k + 1)}>
      <AppLayout key={mountKey} />
    </ShellErrorBoundary>
  );
}

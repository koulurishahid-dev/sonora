import { ClientAppShell } from '@/components/layout/ClientAppShell';

export default function Home() {
  return (
    <>
      <section className="sr-only" aria-label="NAA PAATALU Overview">
        <h1>NAA PAATALU (నా పాటలు) – Private Telugu Music Sanctuary</h1>
        <p>
          Every Song. Every Emotion. My World. Explore Telugu Romance, Soulful Melodies,
          Mass Masala Beats, Sid Sriram Hits, Vinyl Diary, and Midnight Smoke Listening Room.
        </p>
      </section>

      <noscript>
        <div className="min-h-screen bg-[#07070A] text-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center">
          <h1 className="text-2xl font-bold mb-2">NAA PAATALU (నా పాటలు)</h1>
          <p className="text-sm text-[#CBD5E1] max-w-md">
            JavaScript is required to play audio and access your private local Telugu music library,
            playlists, and Vinyl Diary. Please enable JavaScript in your browser to continue.
          </p>
        </div>
      </noscript>

      <ClientAppShell />
    </>
  );
}

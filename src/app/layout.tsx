import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Noto_Sans_Telugu } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';
import { PlayerProvider } from '@/context/PlayerContext';
import { ToastProvider } from '@/context/ToastContext';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
});

const notoTelugu = Noto_Sans_Telugu({
  variable: '--font-noto-telugu',
  subsets: ['telugu', 'latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://sonora-pied.vercel.app'),
  title: 'NAA PAATALU (నా పాటలు) – Every Song. Every Emotion.',
  description:
    'NAA PAATALU (నా పాటలు) – Private Telugu Music Sanctuary, Vinyl Diary & Midnight Smoke Listening Room. తెలుగు పాటల ప్రపంచం.',
  alternates: {
    canonical: '/',
  },
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    url: 'https://sonora-pied.vercel.app',
    title: 'NAA PAATALU (నా పాటలు) – Every Song. Every Emotion.',
    description:
      'Private Telugu Music Sanctuary, Vinyl Diary & Midnight Smoke Listening Room. తెలుగు పాటల ప్రపంచం.',
    siteName: 'NAA PAATALU',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'NAA PAATALU (నా పాటలు) – Telugu Music Sanctuary',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NAA PAATALU (నా పాటలు) – Every Song. Every Emotion.',
    description:
      'Private Telugu Music Sanctuary, Vinyl Diary & Midnight Smoke Listening Room.',
    images: ['/og-image.png'],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'NAA PAATALU',
  },
};

export const viewport: Viewport = {
  themeColor: '#07070A',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${notoTelugu.variable} h-full antialiased dark`}
    >
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="NAA PAATALU" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                if (typeof globalThis === 'undefined') { window.globalThis = window; }
                function showBootError(msg) {
                  try {
                    var id = 'naa-paatalu-boot-error';
                    if (document.getElementById(id)) return;
                    var div = document.createElement('div');
                    div.id = id;
                    div.style.cssText = 'position:fixed;bottom:12px;left:12px;right:12px;z-index:99999;background:#2a0a18;color:#fecdd3;border:1px solid #f43f5e;border-radius:12px;padding:12px;font:12px/1.4 -apple-system,sans-serif;';
                    div.textContent = 'Startup Error: ' + msg;
                    (document.body || document.documentElement).appendChild(div);
                  } catch (e) {}
                }
                window.addEventListener('error', function(e) {
                  if (e && e.message) showBootError(e.message);
                });
                window.addEventListener('unhandledrejection', function(e) {
                  var reason = e && e.reason ? (e.reason.message || String(e.reason)) : 'Promise rejected';
                  showBootError(reason);
                });
              })();
            `,
          }}
        />
      </head>
      <body className="h-full w-full overflow-hidden bg-[#07070A] text-white">
        <ThemeProvider>
          <PlayerProvider>
            <ToastProvider>
              {children}
            </ToastProvider>
          </PlayerProvider>
        </ThemeProvider>
        {/* Register Service Worker for PWA */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
                window.addEventListener('load', () => {
                  navigator.serviceWorker.register('/sw.js').catch(err => {
                    console.log('SW registration error', err);
                  });
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}

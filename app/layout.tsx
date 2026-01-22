import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'IEEE Treasurer Panel',
  description: 'IEEE Computer Society SRMIST - Internal financial management dashboard for treasurer and committee members',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/app-icon.png', sizes: '192x192', type: 'image/png' },
      { url: '/app-icon.png', sizes: '512x512', type: 'image/png' },
      { url: '/app-icon.png', type: 'image/png' },
    ],
    apple: [
      { url: '/app-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    shortcut: [
      { url: '/app-icon.png', type: 'image/png' },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'IEEE Treasurer',
  },
  openGraph: {
    title: 'IEEE Treasurer Panel',
    description: 'IEEE Computer Society SRMIST - Internal financial management dashboard',
    type: 'website',
    url: 'https://treasurer.ieeecssrm.in',
    images: [
      {
        url: '/app-icon.png',
        width: 512,
        height: 512,
        alt: 'IEEE CS SRM Treasurer Panel',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'IEEE Treasurer Panel',
    description: 'IEEE Computer Society SRMIST - Internal financial management dashboard',
    images: ['/app-icon.png'],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#080808',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="IEEE Treasurer" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="application-name" content="IEEE Treasurer" />
        <link rel="icon" href="/app-icon.png" type="image/png" />
        <link rel="icon" href="/app-icon.png" sizes="192x192" type="image/png" />
        <link rel="icon" href="/app-icon.png" sizes="512x512" type="image/png" />
        <link rel="apple-touch-icon" href="/app-icon.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/app-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                const theme = localStorage.getItem('ieee-treasurer-theme') || 'dark';
                document.documentElement.setAttribute('data-theme', theme);
              })();
              
              // Register service worker
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                  navigator.serviceWorker.register('/sw.js')
                    .then((registration) => {
                      console.log('SW registered:', registration);
                    })
                    .catch((error) => {
                      console.log('SW registration failed:', error);
                    });
                });
              }
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}

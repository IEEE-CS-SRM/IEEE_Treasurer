import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'IEEE Treasurer Panel',
  description: 'IEEE Computer Society SRMIST - Internal financial management dashboard for treasurer and committee members',
  icons: {
    icon: '/ieee-symbol.jpg',
    apple: '/ieee-symbol.jpg',
  },
  openGraph: {
    title: 'IEEE Treasurer Panel',
    description: 'IEEE Computer Society SRMIST - Internal financial management dashboard',
    type: 'website',
    url: 'https://treasurer.ieeecssrm.in',
    images: [
      {
        url: '/ieee-symbol.jpg',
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
    images: ['/ieee-symbol.jpg'],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                const theme = localStorage.getItem('ieee-treasurer-theme') || 'dark';
                document.documentElement.setAttribute('data-theme', theme);
              })();
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}

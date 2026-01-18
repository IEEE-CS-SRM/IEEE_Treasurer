/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [],
  },
  // Exclude PrintX and other directories from build
  pageExtensions: ['tsx', 'ts', 'jsx', 'js'],
  transpilePackages: ['@supabase/ssr'],
  turbopack: {},
  // Disable aggressive caching
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, must-revalidate',
          },
        ],
      },
    ]
  },
}

module.exports = nextConfig


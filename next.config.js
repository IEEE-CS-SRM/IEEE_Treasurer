/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [],
  },
  // Exclude PrintX and other directories from build
  pageExtensions: ['tsx', 'ts', 'jsx', 'js'],
  transpilePackages: ['@supabase/ssr'],
  turbopack: {},
}

module.exports = nextConfig


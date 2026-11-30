/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['localhost', 'vercel.app'],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
}

module.exports = nextConfig

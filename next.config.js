/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Skip pre-rendering for auth callback
    skipTrailingSlashRedirect: true,
  },
  // Don't fail build on environment variable validation during build
  typescript: {
    // !! WARN !!
    // Allow production builds to successfully complete even if type errors exist
    // Remove this in production
    ignoreBuildErrors: false,
  },
  eslint: {
    // Ignore ESLint during builds
    ignoreDuringBuilds: false,
  },
}

module.exports = nextConfig

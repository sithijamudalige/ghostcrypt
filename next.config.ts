import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: '**.supabase.co' },
      { protocol: 'https', hostname: 'www.netcad.company' },
    ],
  },
  async headers() {
    return [
      {
        source: '/admin/:path*',
        headers: [ { key: 'X-Robots-Tag', value: 'noindex, nofollow' } ],
      },
      {
        source: '/dashboard/:path*',
        headers: [ { key: 'X-Robots-Tag', value: 'noindex, nofollow' } ],
      },
      {
        source: '/encrypt/:path*',
        headers: [ { key: 'X-Robots-Tag', value: 'noindex, nofollow' } ],
      },
      {
        source: '/login',
        headers: [ { key: 'X-Robots-Tag', value: 'noindex, nofollow' } ],
      },
      {
        source: '/fix-labs',
        headers: [ { key: 'X-Robots-Tag', value: 'noindex, nofollow' } ],
      }
    ];
  },
};

export default nextConfig;

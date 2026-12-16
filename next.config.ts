import type { NextConfig } from 'next';
const cache = [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }];
const nextConfig: NextConfig = {
  images: { unoptimized: true }, compress: true, poweredByHeader: false,
  async headers() { return [
    { source: '/mezo/:path*', headers: cache }, { source: '/projects/:path*', headers: cache }, { source: '/docs/:path*', headers: cache },
    { source: '/:path*', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'X-Frame-Options', value: 'SAMEORIGIN' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }] },
  ]; },
};
export default nextConfig;

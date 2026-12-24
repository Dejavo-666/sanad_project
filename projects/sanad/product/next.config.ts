import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import { buildStaticSecurityHeaders } from './src/server/security-headers';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  serverExternalPackages: [
    '@electric-sql/pglite',
    '@electric-sql/pglite-pgvector',
    'pg',
    'sharp',
    'unpdf',
  ],
  htmlLimitedBots: /.*/,
  turbopack: {
    root: import.meta.dirname,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: buildStaticSecurityHeaders(process.env.APP_URL),
      },
    ];
  },
};

export default withNextIntl(nextConfig);

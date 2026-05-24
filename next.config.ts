import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'exam-app.elevate-bootcamp.cloud',
        pathname: '/storage/entities/**',
      },
    ],
  },
  serverExternalPackages: ['next-auth'],
};

export default withNextIntl(nextConfig);
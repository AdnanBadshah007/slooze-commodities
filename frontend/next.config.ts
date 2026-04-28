import type { NextConfig } from 'next';

const backend =
  process.env.BACKEND_URL?.replace(/\/$/, '') ?? 'http://127.0.0.1:4000';

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/graphql',
        destination: `${backend}/graphql`,
      },
    ];
  },
};

export default nextConfig;

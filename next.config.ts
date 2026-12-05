import type { NextConfig } from 'next';

const isPages = process.env.GITHUB_PAGES === 'true';
const basePath = isPages ? '/hornet-seldon' : '';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  basePath,
  assetPrefix: basePath || undefined,
};

export default nextConfig;

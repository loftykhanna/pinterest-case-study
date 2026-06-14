/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@pins/ui-components', '@pins/types'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'http', hostname: 'localhost' },
    ],
  },
};

module.exports = nextConfig;

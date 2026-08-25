/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/v2/:path*',
        destination: process.env.BACKEND_URL || 'http://backend:8080/api/v2/:path*',
      },
    ];
  },
};

module.exports = nextConfig;

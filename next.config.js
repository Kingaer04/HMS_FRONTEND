/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:57619/api/:path*",
      },
      {
        source: "/hubs/:path*",
        destination: "http://localhost:57619/hubs/:path*",
      },
    ];
  },
};

module.exports = nextConfig;

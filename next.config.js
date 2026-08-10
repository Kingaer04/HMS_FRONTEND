/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "https://localhost:57619/api/:path*",
      },
      {
        source: "/hubs/:path*",
        destination: "https://localhost:57619/hubs/:path*",
      },
    ];
  },
};

module.exports = nextConfig;


const nextConfig = {
  output: "standalone",

  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://api:4000/:path*",
      },
    ];
  },
};

export default nextConfig;

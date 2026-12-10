/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { remotePatterns: [{ protocol: "https", hostname: "**.supabase.co" }] },
  async redirects() {
    return [
      {
        source: "/product/:path*",
        destination: "/products",
        statusCode: 301,
      },
    ];
  },
};
export default nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { remotePatterns: [{ protocol: "https", hostname: "**.supabase.co" }] },
  async redirects() {
    return [
      {
        source: "/products/abc",
        destination: "/products/egg-shaped-aurora-vortex-galaxy-projector",
        statusCode: 301,
      },
      {
        source: "/product/:path*",
        destination: "/products",
        statusCode: 301,
      },
    ];
  },
};
export default nextConfig;

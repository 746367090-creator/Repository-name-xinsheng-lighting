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
        source: "/product/Ourdoor Laser Projector.html",
        destination: "/products/christmas-outdoor-laser-projector-holiday-garden-light",
        statusCode: 301,
      },
      {
        source: "/product/Ourdoor%20Laser%20Projector.html",
        destination: "/products/christmas-outdoor-laser-projector-holiday-garden-light",
        statusCode: 301,
      },
      {
        source: "/product/LED RGB stage light.html",
        destination: "/products/cled-001",
        statusCode: 301,
      },
      {
        source: "/product/LED%20RGB%20stage%20light.html",
        destination: "/products/cled-001",
        statusCode: 301,
      },
      {
        source: "/product/LED Bulb Lamp.html",
        destination: "/products/led-mini-rgb-disco-bulb-e27-e26-b22-auto-rotating-stage-party-light-remote-sound-activated",
        statusCode: 301,
      },
      {
        source: "/product/LED%20Bulb%20Lamp.html",
        destination: "/products/led-mini-rgb-disco-bulb-e27-e26-b22-auto-rotating-stage-party-light-remote-sound-activated",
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

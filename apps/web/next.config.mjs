/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@skyai/shared"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.amazonaws.com" },
      { protocol: "https", hostname: "**.supabase.co" },
    ],
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.API_URL || "http://localhost:4000",
  },
};

export default nextConfig;

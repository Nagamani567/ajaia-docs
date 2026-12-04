/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // mammoth is a Node-only library; keep it out of the bundler.
    serverComponentsExternalPackages: ["mammoth"],
  },
};

export default nextConfig;

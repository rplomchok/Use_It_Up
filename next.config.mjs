/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Fridge photos are resized in the browser, but allow some headroom.
    serverActions: { bodySizeLimit: "5mb" },
  },
};
export default nextConfig;

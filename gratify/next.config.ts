import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ['image/webp', 'image/avif'],
  },
  // Optional: Only include webpack config if you need to import GLB files directly in components
  // Since you're loading from public directory, this may not be needed
  ...(process.env.NODE_ENV === 'production' && {
    webpack: (config) => {
      // Only apply for production builds to avoid Turbopack conflicts
      config.module.rules.push({
        test: /\.(glb|gltf|hdr)$/,
        type: 'asset/resource',
        generator: {
          filename: 'static/assets/[name][ext]',
        },
      });
      return config;
    },
  }),
};

export default nextConfig;

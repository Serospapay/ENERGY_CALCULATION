const withPWA = require("next-pwa")({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        ignored: [
          "**/node_modules/**",
          "**/.git/**",
          "**/.next/**",
          /[\\/]C:[\\/]DumpStack/,
          /[\\/]C:[\\/]pagefile/,
          /[\\/]C:[\\/]swapfile/,
          /[\\/]System Volume Information/,
        ],
        poll: 1000,
      };
    }
    return config;
  },
};

module.exports = withPWA(nextConfig);

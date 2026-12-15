const { withSentryConfig } = require('@sentry/nextjs/config');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  // The idle dev badge sat over the sidebar; errors still show when they happen.
  devIndicators: false,
  turbopack: {},
  serverExternalPackages: ['@zilliz/milvus2-sdk-node'],
  webpack: (config, { isServer }) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
      canvas: false,
    };
    return config;
  },
};

module.exports = withSentryConfig(nextConfig, {
  org: 'ceodesk',
  project: 'ceodesk-web',
  // Only print source map upload logs in CI
  silent: !process.env.CI,
});

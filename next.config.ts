import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  // Bun runtime can't resolve Turbopack's hashed external names (e.g. "pg-587764…"),
  // so bundle the DB and S3 packages instead of externalizing them.
  transpilePackages: [
    "@prisma/client",
    "@prisma/adapter-pg",
    "pg",
    "@aws-sdk/client-s3",
    "@aws-sdk/s3-request-presigner",
    "@aws-sdk/lib-storage",
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default nextConfig;

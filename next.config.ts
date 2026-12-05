import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Cache Components desativado: o shell de gestão usa usePathname em
     componentes de cliente e prerenderiza sem Suspense nesta fase. */
  cacheComponents: false,
  partialPrefetching: false,
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

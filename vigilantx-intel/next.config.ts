import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  // Served behind the Command Dashboard at /intel (see root docker-compose + nginx).
  basePath: '/intel',
  // Force the standalone server to the app root — inside the larger prototype monorepo
  // Next walks up to the workspace root and nests the output, which breaks the Dockerfile.
  outputFileTracingRoot: process.cwd(),
  serverExternalPackages: ['ws'],
  transpilePackages: ['react-map-gl', 'mapbox-gl', 'maplibre-gl'],
  // Client-side code can't read basePath from next.config, so it is shipped as a
  // compile-time constant. src/lib/basePath.apiUrl() prefixes every relative
  // fetch/SSE URL with it — without this, /api/* calls from the /intel page 404.
  env: {
    NEXT_PUBLIC_BASE_PATH: '/intel',
  },
  // Type errors block the build again. They were suppressed while 17 stood
  // unfixed; those are cleared, so the gate can do its job — the AstraPanel
  // crash (createPortal used without an import) shipped precisely because
  // nothing stopped it.
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: "default-src 'self' 'unsafe-inline' 'unsafe-eval' https: wss: data: blob:;" },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
        ],
      },
    ];
  },
};

export default nextConfig;

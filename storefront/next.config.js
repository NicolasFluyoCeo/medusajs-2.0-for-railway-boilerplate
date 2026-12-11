const checkEnvVariables = require("./check-env-variables")

checkEnvVariables()

/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  // Configuración optimizada para mejorar rendimiento y reducir memoria
  experimental: {
    optimizePackageImports: ['@medusajs/ui', '@medusajs/js-sdk'],
    // Removido optimizeCss y memoryBasedWorkers que causan errores
  },
  // Configuración de compresión
  compress: true,
  // Default Next.js code splitting: a custom splitChunks used to force every
  // node_modules package into one ~300 KB 'vendors' chunk loaded on all pages.
  images: {
    // Optimizaciones de imágenes para reducir memoria y mejorar rendimiento
    // WebP only: Cloudflare (free plan) caches one variant per URL and ignores
    // `Vary: Accept`, so an AVIF cached for Chrome would reach browsers that
    // can't decode it. WebP is supported by every current browser.
    formats: ['image/webp'],
    // Uploaded images get a unique URL per file, so the optimized result for
    // a given URL never changes: let the browser and Cloudflare keep it 31 days.
    minimumCacheTTL: 2678400,
    dangerouslyAllowSVG: false,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        
      },
      { // Note: needed to serve images from /public folder
        protocol: process.env.NEXT_PUBLIC_BASE_URL?.startsWith('https') ? 'https' : 'http',
        hostname: process.env.NEXT_PUBLIC_BASE_URL?.replace(/^https?:\/\//, ''),
      },
      { // Note: only needed when using local-file for product media
        protocol: "https",
        hostname: process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL?.replace('https://', ''),
      },
      { // Note: can be removed after deleting demo products
        protocol: "https",
        hostname: "medusa-public-images.s3.eu-west-1.amazonaws.com",
      },
      { // Note: can be removed after deleting demo products
        protocol: "https",
        hostname: "medusa-server-testing.s3.amazonaws.com",
      },
      { // Note: can be removed after deleting demo products
        protocol: "https",
        hostname: "medusa-server-testing.s3.us-east-1.amazonaws.com",
      },
      { // Product media on Cloudflare R2
        protocol: "https",
        hostname: "media.ngsoccergloves.com",
      },
      ...(process.env.NEXT_PUBLIC_MINIO_ENDPOINT ? [{ // Note: needed when using MinIO bucket storage for media
        protocol: "https",
        hostname: process.env.NEXT_PUBLIC_MINIO_ENDPOINT,
      }] : []),
    ],
  },
  serverRuntimeConfig: {
    port: process.env.PORT || 3000
  }
}

module.exports = nextConfig

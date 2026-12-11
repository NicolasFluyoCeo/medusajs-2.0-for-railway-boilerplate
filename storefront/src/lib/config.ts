import Medusa from "@medusajs/js-sdk"

// The sdk only runs on the server (server components and actions), so on
// Railway it can reach the backend over the private network
// (MEDUSA_BACKEND_INTERNAL_URL, e.g. http://backend.railway.internal:8080):
// lower latency and no billed egress. Falls back to the public URL.
// The private network doesn't exist during the build (static pages are
// generated then), so the internal URL is only used at runtime.
const isBuild = process.env.NEXT_PHASE === "phase-production-build"
const MEDUSA_BACKEND_URL =
  (!isBuild && process.env.MEDUSA_BACKEND_INTERNAL_URL) ||
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
  "http://localhost:9000"

export const sdk = new Medusa({
  baseUrl: MEDUSA_BACKEND_URL,
  debug: process.env.NODE_ENV === "development",
  publishableKey: process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY,
})

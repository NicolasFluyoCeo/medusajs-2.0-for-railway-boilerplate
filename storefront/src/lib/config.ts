import Medusa from "@medusajs/js-sdk"

// The sdk only runs on the server (server components and actions), so on
// Railway it can reach the backend over the private network
// (MEDUSA_BACKEND_INTERNAL_URL, e.g. http://backend.railway.internal:8080):
// lower latency and no billed egress. Falls back to the public URL.
const MEDUSA_BACKEND_URL =
  process.env.MEDUSA_BACKEND_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
  "http://localhost:9000"

export const sdk = new Medusa({
  baseUrl: MEDUSA_BACKEND_URL,
  debug: process.env.NODE_ENV === "development",
  publishableKey: process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY,
})

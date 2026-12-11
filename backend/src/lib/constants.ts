import { loadEnv } from '@medusajs/framework/utils'

import { assertValue } from 'utils/assert-value'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

/**
 * Is development environment
 */
export const IS_DEV = process.env.NODE_ENV === 'development'

/**
 * Public URL for the backend
 */
export const BACKEND_URL = process.env.BACKEND_PUBLIC_URL ?? process.env.RAILWAY_PUBLIC_DOMAIN_VALUE ?? 'http://localhost:9000'

/**
 * Database URL for Postgres instance used by the backend
 */
export const DATABASE_URL = assertValue(
  process.env.DATABASE_URL,
  'Environment variable for DATABASE_URL is not set',
)

/**
 * (optional) Redis URL for Redis instance used by the backend
 */
export const REDIS_URL = process.env.REDIS_URL;

/**
 * Admin CORS origins
 */
export const ADMIN_CORS = assertValue(
  process.env.ADMIN_CORS,
  'Environment variable for ADMIN_CORS is not set',
)

/**
 * Auth CORS origins
 */
export const AUTH_CORS = assertValue(
  process.env.AUTH_CORS,
  'Environment variable for AUTH_CORS is not set',
)

/**
 * Store/frontend CORS origins
 */
export const STORE_CORS = assertValue(
  process.env.STORE_CORS,
  'Environment variable for STORE_CORS is not set',
)

/**
 * JWT Secret used for signing JWT tokens
 */
export const JWT_SECRET = assertValue(
  process.env.JWT_SECRET,
  'Environment variable for JWT_SECRET is not set',
)

/**
 * Cookie secret used for signing cookies
 */
export const COOKIE_SECRET = assertValue(
  process.env.COOKIE_SECRET,
  'Environment variable for COOKIE_SECRET is not set',
)

/**
 * (optional) Minio configuration for file storage
 */
export const MINIO_ENDPOINT = process.env.MINIO_ENDPOINT;
export const MINIO_ACCESS_KEY = process.env.MINIO_ACCESS_KEY;
export const MINIO_SECRET_KEY = process.env.MINIO_SECRET_KEY;
export const MINIO_BUCKET = process.env.MINIO_BUCKET; // Optional, if not set bucket will be called: medusa-media

/**
 * (optional) Resend API Key and from Email - do not set if using SendGrid
 */
export const RESEND_API_KEY = process.env.RESEND_API_KEY;
export const RESEND_FROM_EMAIL = process.env.RESEND_FROM;

/**
 * (optionl) SendGrid API Key and from Email - do not set if using Resend
 */
export const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;
export const SENDGRID_FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL;

/**
 * (optional) Stripe API key and webhook secret
 */
export const STRIPE_API_KEY = process.env.STRIPE_API_KEY;
export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;

/**
 * (optional) S3-compatible file storage, e.g. Cloudflare R2. Takes precedence
 * over MinIO when set. S3_FILE_URL is the public base URL of the bucket.
 */
export const S3_FILE_URL = process.env.S3_FILE_URL;
export const S3_ACCESS_KEY_ID = process.env.S3_ACCESS_KEY_ID;
export const S3_SECRET_ACCESS_KEY = process.env.S3_SECRET_ACCESS_KEY;
export const S3_REGION = process.env.S3_REGION || 'auto';
export const S3_BUCKET = process.env.S3_BUCKET;
export const S3_ENDPOINT = process.env.S3_ENDPOINT;

/**
 * (optional) Meilisearch configuration
 */
export const MEILISEARCH_HOST = process.env.MEILISEARCH_HOST;
export const MEILISEARCH_ADMIN_KEY = process.env.MEILISEARCH_ADMIN_KEY;

/**
 * Worker mode
 */
export const WORKER_MODE =
  (process.env.MEDUSA_WORKER_MODE as 'worker' | 'server' | 'shared' | undefined) ?? 'shared'

/**
 * Disable Admin
 */
export const SHOULD_DISABLE_ADMIN = process.env.MEDUSA_DISABLE_ADMIN === 'true'

/**
 * (optional) USPS live shipping rates.
 * USPS_CLIENT_ID/SECRET are the consumer key/secret from developers.usps.com.
 * USPS_ORIGIN_ZIP is the ZIP code you ship from. All three are required to
 * enable the USPS fulfillment provider.
 */
export const USPS_CLIENT_ID = process.env.USPS_CLIENT_ID
export const USPS_CLIENT_SECRET = process.env.USPS_CLIENT_SECRET
export const USPS_ORIGIN_ZIP = process.env.USPS_ORIGIN_ZIP
export const USPS_PRICE_TYPE = process.env.USPS_PRICE_TYPE ?? 'RETAIL'
export const USPS_WEIGHT_UNIT =
  (process.env.USPS_WEIGHT_UNIT as 'g' | 'oz' | 'lb' | undefined) ?? 'g'
export const USPS_BASE_URL = process.env.USPS_BASE_URL
export const USPS_DEFAULT_ITEM_WEIGHT = process.env.USPS_DEFAULT_ITEM_WEIGHT
  ? Number(process.env.USPS_DEFAULT_ITEM_WEIGHT)
  : undefined

/**
 * Shared strictly-typed Cloudflare Workers ambient runtime interfaces
 * for D1 SQLite, R2 Object Storage, KV Namespace, and Cron Triggers.
 * Zero external runtime dependencies required.
 */

export interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta: {
    duration?: number;
    changes?: number;
    last_row_id?: number;
    rows_read?: number;
    rows_written?: number;
  };
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = Record<string, unknown>>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
  exec(query: string): Promise<{ count: number; duration: number }>;
}

export interface R2ObjectBody {
  key: string;
  size: number;
  etag: string;
  httpMetadata?: { contentType?: string; cacheControl?: string };
  customMetadata?: Record<string, string>;
  text(): Promise<string>;
  json<T = unknown>(): Promise<T>;
  arrayBuffer(): Promise<ArrayBuffer>;
}

export interface R2PutOptions {
  httpMetadata?: { contentType?: string; cacheControl?: string };
  customMetadata?: Record<string, string>;
}

export interface R2ListResult {
  objects: Array<{
    key: string;
    size: number;
    etag: string;
    uploaded?: Date;
    customMetadata?: Record<string, string>;
  }>;
  truncated: boolean;
  cursor?: string;
}

export interface R2Bucket {
  get(key: string): Promise<R2ObjectBody | null>;
  put(
    key: string,
    value: string | ArrayBuffer | ArrayBufferView | ReadableStream<Uint8Array> | null,
    options?: R2PutOptions
  ): Promise<R2ObjectBody | null>;
  delete(keys: string | string[]): Promise<void>;
  list(options?: { prefix?: string; limit?: number; cursor?: string }): Promise<R2ListResult>;
}

export interface KVNamespace {
  get(key: string, type?: 'text' | 'json'): Promise<any>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
}

export interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

export interface ScheduledController {
  cron: string;
  scheduledTime: number;
  noRetry(): void;
}

export type PanelEnv = 'SANDBOX' | 'PROD';

export type MediaSafetyTier =
  | 'TIER_1_SOCIAL_SAFE'
  | 'TIER_2_WEB_EDITORIAL'
  | 'TIER_3_QUARANTINE';

export interface R2MediaManifestItem {
  id: string;
  key: string;
  url: string;
  mediaType: 'image' | 'video';
  tier: MediaSafetyTier;
  section:
    | 'hero_slider'
    | 'core_knitwear_tees'
    | 'arutemika_leather_500'
    | 'visual_hooks_sourcing';
  title: string;
  subtitle?: string;
  sku?: string;
  entity: 'HANDS & HEAD' | 'RAWx' | 'HANDFILM' | 'Arutemika';
  pinned?: boolean;
  allowedDomains?: string[];
  updatedAt: string;
}

export interface R2MediaManifest {
  version: string;
  updatedAt: string;
  updatedByEnv: PanelEnv;
  rotationEpoch: number;
  pinnedHeroSkus: string[];
  items: R2MediaManifestItem[];
}

export interface DualPanelSnapshot {
  snapshotId: string;
  sourceEnv: PanelEnv;
  targetEnv: PanelEnv;
  timestamp: string;
  checksumSha256: string;
  pinnedHeroSkus: string[];
  catalogOverrides: Record<string, unknown>;
  mediaManifest: R2MediaManifest;
}

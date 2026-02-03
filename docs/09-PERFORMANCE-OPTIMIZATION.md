# Zens Aksesuar - Performance & Optimization

## 🎯 Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| **LCP** (Largest Contentful Paint) | < 2.5s | 75th percentile |
| **FID** (First Input Delay) | < 100ms | 75th percentile |
| **CLS** (Cumulative Layout Shift) | < 0.1 | 75th percentile |
| **TTFB** (Time to First Byte) | < 200ms | 95th percentile |
| **TTI** (Time to Interactive) | < 3.5s | 75th percentile |
| **API Response** | < 500ms | 95th percentile |
| **Builder Interaction** | < 100ms | User-perceived |

---

## 🖼️ Image Optimization

### Next.js Image Component

```tsx
// components/ui/OptimizedImage.tsx

import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  className?: string;
}

export function OptimizedImage({
  src,
  alt,
  width,
  height,
  priority = false,
  className,
}: OptimizedImageProps) {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className={cn('overflow-hidden', className)}>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        loading={priority ? 'eager' : 'lazy'}
        quality={85}
        placeholder="blur"
        blurDataURL={generateBlurPlaceholder(width, height)}
        onLoad={() => setIsLoading(false)}
        className={cn(
          'transition-all duration-500',
          isLoading ? 'scale-105 blur-sm' : 'scale-100 blur-0'
        )}
      />
    </div>
  );
}

// Generate tiny blur placeholder
function generateBlurPlaceholder(width: number, height: number): string {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
      <filter id="blur" filterUnits="userSpaceOnUse">
        <feGaussianBlur stdDeviation="20" />
      </filter>
      <rect width="100%" height="100%" fill="#f5f5f0" filter="url(#blur)" />
    </svg>
  `;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}
```

### Image Processing Pipeline

```typescript
// services/image/processor.ts

import sharp from 'sharp';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const s3 = new S3Client({ region: process.env.AWS_REGION });

interface ProcessedImage {
  original: string;
  thumbnail: string;
  medium: string;
  large: string;
  preview: string; // For builder
  placeholder: string; // Blur placeholder
}

export async function processProductImage(
  buffer: Buffer,
  productId: string
): Promise<ProcessedImage> {
  const timestamp = Date.now();
  const basePath = `products/${productId}`;

  // Generate sizes
  const sizes = [
    { name: 'thumbnail', width: 150, height: 150 },
    { name: 'medium', width: 400, height: 400 },
    { name: 'large', width: 800, height: 800 },
    { name: 'preview', width: 200, height: 200 }, // Builder preview
  ];

  const results: Partial<ProcessedImage> = {};

  // Process original
  const original = await sharp(buffer)
    .webp({ quality: 90 })
    .toBuffer();

  await uploadToS3(`${basePath}/original-${timestamp}.webp`, original);
  results.original = getCDNUrl(`${basePath}/original-${timestamp}.webp`);

  // Process each size
  for (const size of sizes) {
    const processed = await sharp(buffer)
      .resize(size.width, size.height, {
        fit: 'cover',
        position: 'center',
      })
      .webp({ quality: 85 })
      .toBuffer();

    await uploadToS3(`${basePath}/${size.name}-${timestamp}.webp`, processed);
    results[size.name as keyof ProcessedImage] = getCDNUrl(
      `${basePath}/${size.name}-${timestamp}.webp`
    );
  }

  // Generate blur placeholder (tiny base64)
  const placeholder = await sharp(buffer)
    .resize(10, 10)
    .blur()
    .webp({ quality: 20 })
    .toBuffer();

  results.placeholder = `data:image/webp;base64,${placeholder.toString('base64')}`;

  return results as ProcessedImage;
}

async function uploadToS3(key: string, buffer: Buffer): Promise<void> {
  await s3.send(
    new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET!,
      Key: key,
      Body: buffer,
      ContentType: 'image/webp',
      CacheControl: 'public, max-age=31536000, immutable',
    })
  );
}

function getCDNUrl(key: string): string {
  return `https://${process.env.CLOUDFRONT_DOMAIN}/${key}`;
}
```

### Responsive Images

```tsx
// For product grid
<Image
  src={product.image}
  alt={product.name}
  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
  fill
  className="object-cover"
/>

// For hero images
<Image
  src="/hero.webp"
  alt="Hero"
  priority
  fill
  sizes="100vw"
  className="object-cover"
/>
```

---

## ⚡ Caching Strategy

### Multi-Layer Cache Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              CACHING LAYERS                                          │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────┐
│  LAYER 1: BROWSER CACHE                                                              │
│  ├── Static assets (fonts, images): 1 year                                          │
│  ├── JS/CSS bundles: 1 year (hashed filenames)                                      │
│  └── API responses: varies by endpoint                                              │
└─────────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  LAYER 2: CDN CACHE (CloudFront/Vercel Edge)                                        │
│  ├── Static pages: stale-while-revalidate                                           │
│  ├── Images: 1 year (immutable)                                                     │
│  └── API: selective caching                                                         │
└─────────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  LAYER 3: APPLICATION CACHE (Redis)                                                  │
│  ├── Database query results                                                         │
│  ├── Computed data (compatibility rules)                                            │
│  ├── Session data                                                                   │
│  └── Rate limiting counters                                                         │
└─────────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  LAYER 4: DATABASE CACHE (PostgreSQL)                                               │
│  ├── Query plan cache                                                               │
│  ├── Buffer cache                                                                   │
│  └── Connection pooling (PgBouncer)                                                 │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

### Redis Caching Implementation

```typescript
// lib/cache/redis.ts

import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_URL!,
  token: process.env.UPSTASH_REDIS_TOKEN!,
});

interface CacheOptions {
  ttl?: number; // seconds
  tags?: string[];
}

export const cache = {
  async get<T>(key: string): Promise<T | null> {
    const data = await redis.get(key);
    return data as T | null;
  },

  async set<T>(key: string, value: T, options: CacheOptions = {}): Promise<void> {
    const { ttl = 3600 } = options;
    await redis.setex(key, ttl, JSON.stringify(value));

    // Track tags for invalidation
    if (options.tags) {
      for (const tag of options.tags) {
        await redis.sadd(`tag:${tag}`, key);
      }
    }
  },

  async invalidate(key: string): Promise<void> {
    await redis.del(key);
  },

  async invalidateByTag(tag: string): Promise<void> {
    const keys = await redis.smembers(`tag:${tag}`);
    if (keys.length > 0) {
      await redis.del(...keys);
      await redis.del(`tag:${tag}`);
    }
  },

  // Cached wrapper with stale-while-revalidate pattern
  async swr<T>(
    key: string,
    fetcher: () => Promise<T>,
    options: CacheOptions & { staleTime?: number } = {}
  ): Promise<T> {
    const { ttl = 3600, staleTime = 60 } = options;

    // Try to get from cache
    const cached = await this.get<{ data: T; timestamp: number }>(key);

    if (cached) {
      const age = Date.now() - cached.timestamp;

      // Fresh: return cached data
      if (age < staleTime * 1000) {
        return cached.data;
      }

      // Stale but valid: return cached data and revalidate in background
      if (age < ttl * 1000) {
        // Don't await - let it run in background
        fetcher().then((data) => {
          this.set(key, { data, timestamp: Date.now() }, options);
        });
        return cached.data;
      }
    }

    // No cache or expired: fetch fresh data
    const data = await fetcher();
    await this.set(key, { data, timestamp: Date.now() }, options);
    return data;
  },
};

// Cache key generators
export const cacheKeys = {
  products: {
    list: (filters: string) => `products:list:${filters}`,
    bySlug: (slug: string) => `products:slug:${slug}`,
    byId: (id: string) => `products:id:${id}`,
    featured: () => `products:featured`,
  },
  categories: {
    all: () => `categories:all`,
    bySlug: (slug: string) => `categories:slug:${slug}`,
  },
  compatibility: {
    rules: () => `compatibility:rules`,
    forProduct: (productId: string) => `compatibility:product:${productId}`,
  },
  cart: {
    bySession: (sessionId: string) => `cart:session:${sessionId}`,
    byUser: (userId: string) => `cart:user:${userId}`,
  },
};
```

### Next.js Data Cache

```typescript
// app/(shop)/products/[slug]/page.tsx

import { unstable_cache } from 'next/cache';
import { Product } from '@/models';

// Cache product data with tags
const getProduct = unstable_cache(
  async (slug: string) => {
    return Product.findOne({ slug, isActive: true })
      .populate({
        path: 'variants',
        match: { isActive: true }
      })
      .populate('images')
      .populate('category');
  },
  ['product'],
  {
    tags: ['products'],
    revalidate: 3600, // 1 hour
  }
);

export default async function ProductPage({
  params,
}: {
  params: { slug: string };
}) {
  const product = await getProduct(params.slug);
  // ...
}

// Revalidate on product update
export async function updateProduct(id: string, data: any) {
  await Product.findByIdAndUpdate(id, data);
  revalidateTag('products');
}
```

---

## 🚀 Code Splitting & Bundle Optimization

### Dynamic Imports

```tsx
// Lazy load heavy components
import dynamic from 'next/dynamic';

// Builder component (heavy with canvas)
const JewelryBuilder = dynamic(
  () => import('@/components/builder/JewelryBuilder'),
  {
    loading: () => <BuilderSkeleton />,
    ssr: false, // Disable SSR for canvas
  }
);

// Admin charts
const AnalyticsCharts = dynamic(
  () => import('@/components/admin/AnalyticsCharts'),
  {
    loading: () => <ChartsSkeleton />,
  }
);

// Rich text editor (admin only)
const RichTextEditor = dynamic(
  () => import('@/components/admin/RichTextEditor'),
  {
    ssr: false,
  }
);
```

### Route-Based Code Splitting

```tsx
// Next.js App Router automatically code-splits by route
// Each page only loads its required JS

// app/(shop)/layout.tsx - Customer layout
export default function ShopLayout({ children }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}

// app/(admin)/layout.tsx - Admin layout (separate bundle)
export default function AdminLayout({ children }) {
  return (
    <AdminProvider>
      <AdminSidebar />
      <main>{children}</main>
    </AdminProvider>
  );
}
```

### Bundle Analysis

```javascript
// next.config.js

const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

module.exports = withBundleAnalyzer({
  // ...config
});

// Run: ANALYZE=true pnpm build
```

---

## 🗃️ Database Optimization

### Query Optimization

```typescript
// ❌ N+1 Query Problem
const products = await Product.find();
for (const product of products) {
  const variants = await ProductVariant.find({ productId: product._id });
}

// ✅ Use populate for eager loading
const products = await Product.find()
  .populate('variants')
  .populate({
    path: 'images',
    options: { limit: 1 }
  })
  .populate({
    path: 'category',
    select: 'id slug'
  });

// ✅ Select only needed fields
const productList = await Product.find()
  .select('id slug nameTr basePriceTRY')
  .populate({
    path: 'images',
    select: 'url',
    options: { limit: 1 }
  });
```

### Database Indexes

```typescript
// models/Product.ts - Mongoose schema indexes

const ProductSchema = new Schema({
  // ... fields
});

// Create indexes for common queries
ProductSchema.index({ slug: 1 }, { unique: true });
ProductSchema.index({ categoryId: 1 });
ProductSchema.index({ slotType: 1 });
ProductSchema.index({ isActive: 1, isFeatured: 1 });
ProductSchema.index({ tags: 1 }); // For array field queries

// Text index for search
ProductSchema.index({ 
  nameTr: 'text', 
  nameEn: 'text', 
  descTr: 'text', 
  tags: 'text' 
});

// ProductVariant indexes
ProductVariantSchema.index({ productId: 1 });
ProductVariantSchema.index({ sku: 1 }, { unique: true });
ProductVariantSchema.index({ stock: 1 }); // For low stock queries

// Order indexes
OrderSchema.index({ userId: 1 });
OrderSchema.index({ status: 1, createdAt: -1 });
OrderSchema.index({ orderNumber: 1 }, { unique: true });
```

### Connection Management

```typescript
// lib/mongoose.ts

import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error('Please define MONGODB_URI environment variable');
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongoose: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongoose || { conn: null, promise: null };

if (!global.mongoose) {
  global.mongoose = cached;
}

async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10, // Connection pool size
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts);
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export default connectDB;
```

---

## 📦 API Optimization

### Batch Requests

```typescript
// Instead of multiple requests
const [products, categories, featured] = await Promise.all([
  api.product.list.query(),
  api.category.all.query(),
  api.product.featured.query(),
]);

// tRPC batching (automatic)
// Multiple queries in same render cycle are batched
```

### Response Compression

```typescript
// next.config.js
module.exports = {
  compress: true, // Enable gzip/brotli compression
};

// API routes - already compressed by Vercel
```

### Pagination & Cursor-Based Loading

```typescript
// Cursor-based pagination for large lists
const getOrders = async (cursor?: string, limit = 20) => {
  let query = Order.find()
    .sort({ createdAt: -1 })
    .limit(limit + 1)
    .populate('items');
  
  if (cursor) {
    query = query.where('_id').lt(cursor);
  }
  
  const orders = await query;

  const hasMore = orders.length > limit;
  const items = hasMore ? orders.slice(0, -1) : orders;
  const nextCursor = hasMore ? items[items.length - 1]._id : null;

  return { items, nextCursor };
};
```

---

## 📊 Performance Monitoring

### Web Vitals Tracking

```tsx
// app/layout.tsx

import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
```

### Custom Metrics

```typescript
// lib/analytics/performance.ts

import { onCLS, onFID, onLCP, onFCP, onTTFB } from 'web-vitals';

export function reportWebVitals() {
  onCLS((metric) => sendToAnalytics('CLS', metric));
  onFID((metric) => sendToAnalytics('FID', metric));
  onLCP((metric) => sendToAnalytics('LCP', metric));
  onFCP((metric) => sendToAnalytics('FCP', metric));
  onTTFB((metric) => sendToAnalytics('TTFB', metric));
}

function sendToAnalytics(name: string, metric: any) {
  // Send to Google Analytics
  gtag('event', name, {
    event_category: 'Web Vitals',
    event_label: metric.id,
    value: Math.round(name === 'CLS' ? metric.value * 1000 : metric.value),
    non_interaction: true,
  });

  // Send to custom analytics/monitoring
  if (process.env.NODE_ENV === 'production') {
    fetch('/api/analytics/vitals', {
      method: 'POST',
      body: JSON.stringify({ name, ...metric }),
      keepalive: true,
    });
  }
}
```

### Sentry Performance Monitoring

```typescript
// lib/sentry.ts

import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 0.1, // 10% of transactions
  profilesSampleRate: 0.1,
  
  integrations: [
    new Sentry.BrowserTracing({
      tracePropagationTargets: ['localhost', 'zensaksesuar.com'],
    }),
  ],
  
  beforeSend(event) {
    // Filter out non-critical errors
    return event;
  },
});
```

---

## ⚡ Builder Performance

### Canvas Optimization

```typescript
// components/builder/PreviewCanvas.tsx

import { useRef, useEffect, useCallback } from 'react';

export function PreviewCanvas({ layers }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageCache = useRef<Map<string, HTMLImageElement>>(new Map());
  const renderRequestRef = useRef<number>();

  // Pre-load and cache images
  const preloadImage = useCallback(async (src: string) => {
    if (imageCache.current.has(src)) {
      return imageCache.current.get(src)!;
    }

    return new Promise<HTMLImageElement>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        imageCache.current.set(src, img);
        resolve(img);
      };
      img.src = src;
    });
  }, []);

  // Debounced render
  const render = useCallback(() => {
    if (renderRequestRef.current) {
      cancelAnimationFrame(renderRequestRef.current);
    }

    renderRequestRef.current = requestAnimationFrame(async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Use OffscreenCanvas for better performance (if supported)
      const offscreen = canvas.transferControlToOffscreen?.() || canvas;
      const offCtx = offscreen.getContext('2d');

      // Clear and render layers
      offCtx.clearRect(0, 0, canvas.width, canvas.height);

      for (const layer of layers) {
        const img = await preloadImage(layer.imageUrl);
        offCtx.drawImage(img, layer.x, layer.y, layer.width, layer.height);
      }
    });
  }, [layers, preloadImage]);

  useEffect(() => {
    render();
    return () => {
      if (renderRequestRef.current) {
        cancelAnimationFrame(renderRequestRef.current);
      }
    };
  }, [render]);

  return (
    <canvas
      ref={canvasRef}
      width={400}
      height={500}
      style={{ width: '100%', height: 'auto' }}
    />
  );
}
```

### Compatibility Check Optimization

```typescript
// services/compatibility/engine.ts

// Memoize rule matching
const matchCache = new Map<string, boolean>();

function getCacheKey(rule: Rule, product: Product): string {
  return `${rule.id}:${product.id}`;
}

function matchesRule(rule: Rule, product: Product): boolean {
  const cacheKey = getCacheKey(rule, product);
  
  if (matchCache.has(cacheKey)) {
    return matchCache.get(cacheKey)!;
  }

  const result = /* actual matching logic */;
  matchCache.set(cacheKey, result);
  return result;
}

// Clear cache on rule updates
export function invalidateCompatibilityCache() {
  matchCache.clear();
}
```

---

## 🔧 Build Optimization

### Next.js Configuration

```javascript
// next.config.js

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable experimental features
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },

  // Image optimization
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.cloudfront.net',
      },
    ],
  },

  // Compiler optimizations
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },

  // Headers for caching
  async headers() {
    return [
      {
        source: '/fonts/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
```

### Font Optimization

```tsx
// app/layout.tsx

import { Cormorant_Garamond, Inter } from 'next/font/google';

const cormorant = Cormorant_Garamond({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-display',
});

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-body',
});

export default function RootLayout({ children }) {
  return (
    <html className={`${cormorant.variable} ${inter.variable}`}>
      <body className="font-body">{children}</body>
    </html>
  );
}
```

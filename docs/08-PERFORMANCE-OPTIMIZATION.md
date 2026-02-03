# Performance Optimization Strategy

## ⚡ Performance Goals

| Metric | Target | Priority |
|--------|--------|----------|
| Largest Contentful Paint (LCP) | < 2.5s | Critical |
| First Input Delay (FID) | < 100ms | Critical |
| Cumulative Layout Shift (CLS) | < 0.1 | High |
| Time to First Byte (TTFB) | < 200ms | High |
| Builder Interaction Response | < 100ms | Critical |
| Full Page Load | < 3s | High |
| Lighthouse Score | > 90 | High |

---

## 🏗️ Frontend Performance

### Next.js Optimization

```typescript
// next.config.js

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable React Strict Mode
  reactStrictMode: true,
  
  // Image Optimization
  images: {
    domains: [
      'zens-assets.s3.eu-central-1.amazonaws.com',
      'd1234567890.cloudfront.net',
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000, // 1 year
  },
  
  // Compiler optimizations
  compiler: {
    // Remove console.log in production
    removeConsole: process.env.NODE_ENV === 'production',
  },
  
  // Experimental features
  experimental: {
    // Optimize package imports
    optimizePackageImports: [
      'lucide-react',
      'framer-motion',
      '@radix-ui/react-icons',
    ],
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

### Code Splitting Strategy

```typescript
// Dynamic imports for heavy components

// Jewelry Builder (load on demand)
const JewelryBuilder = dynamic(
  () => import('@/components/builder/JewelryBuilder'),
  {
    loading: () => <BuilderSkeleton />,
    ssr: false, // Canvas-based, no SSR needed
  }
);

// Admin Dashboard (admin-only)
const AdminDashboard = dynamic(
  () => import('@/components/admin/Dashboard'),
  {
    loading: () => <AdminSkeleton />,
  }
);

// Payment Form (load when needed)
const PaymentForm = dynamic(
  () => import('@/components/checkout/PaymentForm'),
  {
    loading: () => <PaymentSkeleton />,
  }
);

// Heavy chart libraries
const AnalyticsChart = dynamic(
  () => import('@/components/admin/AnalyticsChart'),
  { ssr: false }
);
```

### Bundle Size Optimization

```typescript
// Import optimization examples

// ❌ Bad - imports entire library
import { Button, Card, Modal, Input, ... } from '@/components/ui';

// ✅ Good - import only what's needed
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

// ❌ Bad - entire icon library
import * as Icons from 'lucide-react';

// ✅ Good - tree-shakeable imports
import { ShoppingBag, Heart, Search } from 'lucide-react';

// ❌ Bad - entire lodash
import _ from 'lodash';

// ✅ Good - specific function
import debounce from 'lodash/debounce';
```

---

## 🖼️ Image Optimization

### Image Pipeline

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         IMAGE OPTIMIZATION PIPELINE                          │
└─────────────────────────────────────────────────────────────────────────────┘

[Admin Upload]
      │
      ▼
┌─────────────────┐
│  Sharp.js       │
│  Processing     │
│  • Resize       │
│  • Compress     │
│  • Format conv. │
└─────────────────┘
      │
      ▼
┌─────────────────┐
│  Generate       │
│  Variants       │
│  • thumbnail    │
│  • small        │
│  • medium       │
│  • large        │
│  • original     │
└─────────────────┘
      │
      ▼
┌─────────────────┐
│  Upload to S3   │
│  • WebP format  │
│  • AVIF format  │
│  • Original     │
└─────────────────┘
      │
      ▼
┌─────────────────┐
│  CloudFront CDN │
│  Edge Caching   │
└─────────────────┘
      │
      ▼
[User Browser]
  • Auto-format selection (WebP/AVIF)
  • Responsive sizing
  • Lazy loading
```

### Image Component

```tsx
// components/ui/optimized-image.tsx

import Image from 'next/image';
import { useState } from 'react';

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
  
  // Generate blur placeholder
  const blurDataURL = generateBlurPlaceholder(width, height);
  
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        loading={priority ? 'eager' : 'lazy'}
        placeholder="blur"
        blurDataURL={blurDataURL}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className={`
          duration-700 ease-in-out
          ${isLoading 
            ? 'scale-110 blur-lg grayscale' 
            : 'scale-100 blur-0 grayscale-0'
          }
        `}
        onLoadingComplete={() => setIsLoading(false)}
      />
    </div>
  );
}

function generateBlurPlaceholder(width: number, height: number): string {
  // Simple SVG blur placeholder
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
      <filter id="b" color-interpolation-filters="sRGB">
        <feGaussianBlur stdDeviation="20"/>
      </filter>
      <rect width="100%" height="100%" fill="#f7f5f3"/>
    </svg>`
  )}`;
}
```

### Builder Preview Images

```typescript
// Optimize builder preview images

interface BuilderImageConfig {
  // Pre-render common combinations
  preRenderPopular: boolean;
  
  // Canvas rendering settings
  canvasQuality: number;
  
  // Caching strategy
  cacheDuration: number;
}

const builderImageConfig: BuilderImageConfig = {
  preRenderPopular: true,
  canvasQuality: 0.9,
  cacheDuration: 86400, // 24 hours
};

// Pre-render popular combinations during off-peak
async function preRenderPopularBuilds() {
  const popularBuilds = await getPopularBuildCombinations();
  
  for (const build of popularBuilds) {
    const preview = await generatePreview(build.parts);
    await cachePreview(build.hash, preview);
  }
}

// Use cached preview if available
async function getOrGeneratePreview(parts: Product[]): Promise<string> {
  const hash = generateBuildHash(parts);
  
  // Check cache first
  const cached = await redis.get(`preview:${hash}`);
  if (cached) return cached;
  
  // Generate and cache
  const preview = await generatePreview(parts);
  await redis.setex(`preview:${hash}`, builderImageConfig.cacheDuration, preview);
  
  return preview;
}
```

---

## 🗄️ Database Performance

### Query Optimization

```typescript
// Optimized product queries with proper indexing

// ❌ Bad - N+1 query problem
const products = await Product.find();
for (const product of products) {
  const images = await ProductImage.find({ productId: product._id });
}

// ✅ Good - Single query with population
const products = await Product.find({ isActive: true })
  .populate({
    path: 'images',
    match: { isMain: true },
    options: { limit: 1 },
  })
  .populate('slotType')
  .populate('category');

// ✅ Better - Select only needed fields
const products = await Product.find({ isActive: true })
  .select('id slug nameEn nameTr basePriceTRY')
  .populate({
    path: 'images',
    match: { isMain: true },
    options: { limit: 1 },
    select: 'url alt',
  })
  .lean(); // Returns plain objects for better performance
```

### Database Indexes

```javascript
// Essential indexes for Zens (defined in Mongoose schemas)

// Products - compound indexes
ProductSchema.index({ isActive: 1, slotType: 1 });
ProductSchema.index({ categoryId: 1, isActive: 1 });
ProductSchema.index({ slug: 1 }, { unique: true });
ProductSchema.index({ basePriceTRY: 1, isActive: 1 });

-- Compatibility
CREATE INDEX idx_compat_rules_source_target ON compatibility_rules(source_type_id, target_type_id);
CREATE INDEX idx_compat_rules_group ON compatibility_rules(group_id) WHERE is_active = true;

-- Orders
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at DESC);
CREATE INDEX idx_orders_number ON orders(order_number);

-- Cart
CREATE INDEX idx_cart_items_cart ON cart_items(cart_id);
CREATE INDEX idx_cart_session ON carts(session_id);

-- Full-text search for products
// Text search index for MongoDB
ProductSchema.index({ nameEn: 'text', nameTr: 'text', tags: 'text' });
```

### Connection Pooling

```typescript
// packages/database/src/client.ts

import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable');
}

// Global cache for connection (important for serverless)
let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log('✅ MongoDB connected');
      return mongoose;
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

// For serverless, MongoDB Atlas connection pooling handles this automatically
// Ensure MONGODB_URI uses mongodb+srv:// for proper connection management
```

---

## 🚀 Caching Strategy

### Multi-Layer Caching

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CACHING LAYERS                                     │
└─────────────────────────────────────────────────────────────────────────────┘

Layer 1: Browser Cache
├── Static assets (JS, CSS, fonts): 1 year, immutable
├── Images: 1 year via CDN
└── API responses: SWR (stale-while-revalidate)

Layer 2: CDN Edge Cache (Cloudflare/Vercel)
├── Static pages: 1 hour, ISR revalidation
├── Product pages: 5 minutes
├── Images: 1 year
└── API responses: Varies by endpoint

Layer 3: Redis Cache (Application)
├── User sessions: 7 days
├── Cart data: 30 days
├── Product catalog: 5 minutes
├── Compatibility rules: 1 hour
├── Builder previews: 24 hours
└── Rate limiting: 1 minute

Layer 4: Database Query Cache
├── Frequently accessed queries
└── Materialized views for reports
```

### Redis Caching Implementation

```typescript
// packages/api/src/lib/cache/redis.ts

import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

interface CacheOptions {
  ttl?: number; // seconds
  tags?: string[]; // for invalidation
}

export async function cached<T>(
  key: string,
  fn: () => Promise<T>,
  options: CacheOptions = {}
): Promise<T> {
  const { ttl = 300, tags = [] } = options;
  
  // Try cache first
  const cached = await redis.get(key);
  if (cached) {
    return JSON.parse(cached);
  }
  
  // Execute function
  const result = await fn();
  
  // Store in cache
  if (ttl > 0) {
    await redis.setex(key, ttl, JSON.stringify(result));
    
    // Store tags for invalidation
    for (const tag of tags) {
      await redis.sadd(`tag:${tag}`, key);
    }
  }
  
  return result;
}

export async function invalidateTag(tag: string): Promise<void> {
  const keys = await redis.smembers(`tag:${tag}`);
  if (keys.length > 0) {
    await redis.del(...keys);
    await redis.del(`tag:${tag}`);
  }
}

// Usage example
export async function getProducts(categoryId: string) {
  return cached(
    `products:category:${categoryId}`,
    () => Product.find({ categoryId, status: 'ACTIVE' }),
    {
      ttl: 300, // 5 minutes
      tags: ['products', `category:${categoryId}`],
    }
  );
}

// Invalidate on product update
export async function updateProduct(id: string, data: any) {
  const product = await Product.findByIdAndUpdate(
    id,
    data,
    { new: true }
  );
  
  // Invalidate related caches
  await invalidateTag('products');
  await invalidateTag(`category:${product.categoryId}`);
  await invalidateTag(`product:${id}`);
  
  return product;
}
```

### React Query Client Configuration

```typescript
// apps/web/lib/query-client.ts

import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Stale time - how long data is considered fresh
      staleTime: 1000 * 60 * 5, // 5 minutes
      
      // Cache time - how long to keep in cache
      gcTime: 1000 * 60 * 30, // 30 minutes
      
      // Retry failed requests
      retry: (failureCount, error) => {
        if (error.status === 404) return false;
        if (error.status === 401) return false;
        return failureCount < 3;
      },
      
      // Refetch on window focus (for fresh data)
      refetchOnWindowFocus: false,
      
      // Refetch on reconnect
      refetchOnReconnect: true,
    },
    mutations: {
      retry: false,
    },
  },
});

// Prefetch critical data
export async function prefetchCriticalData() {
  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: ['categories'],
      queryFn: () => trpc.categories.getAll.query(),
    }),
    queryClient.prefetchQuery({
      queryKey: ['partTypes'],
      queryFn: () => trpc.partTypes.getAll.query(),
    }),
  ]);
}
```

---

## ⚡ Builder Performance

### Canvas Optimization

```typescript
// Optimized canvas rendering for builder

class OptimizedBuilderCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private offscreenCanvas: OffscreenCanvas;
  private imageCache: Map<string, ImageBitmap>;
  private renderQueue: RenderTask[];
  private isRendering: boolean = false;
  
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', {
      alpha: true,
      desynchronized: true, // Better performance
    })!;
    
    // Use OffscreenCanvas for background processing
    this.offscreenCanvas = new OffscreenCanvas(
      canvas.width,
      canvas.height
    );
    
    this.imageCache = new Map();
    this.renderQueue = [];
  }
  
  // Pre-load images with ImageBitmap (faster than Image)
  async preloadImage(url: string): Promise<ImageBitmap> {
    if (this.imageCache.has(url)) {
      return this.imageCache.get(url)!;
    }
    
    const response = await fetch(url);
    const blob = await response.blob();
    const bitmap = await createImageBitmap(blob);
    
    this.imageCache.set(url, bitmap);
    return bitmap;
  }
  
  // Batch render updates
  queueRender(task: RenderTask): void {
    this.renderQueue.push(task);
    this.scheduleRender();
  }
  
  private scheduleRender(): void {
    if (this.isRendering) return;
    
    requestAnimationFrame(() => {
      this.isRendering = true;
      this.processRenderQueue();
      this.isRendering = false;
    });
  }
  
  private processRenderQueue(): void {
    // Process all queued tasks in one frame
    const tasks = this.renderQueue.splice(0);
    
    // Render to offscreen canvas
    const offCtx = this.offscreenCanvas.getContext('2d')!;
    offCtx.clearRect(0, 0, this.offscreenCanvas.width, this.offscreenCanvas.height);
    
    // Sort by z-index and render
    tasks
      .sort((a, b) => a.zIndex - b.zIndex)
      .forEach(task => this.renderTask(offCtx, task));
    
    // Copy to main canvas in one operation
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.drawImage(this.offscreenCanvas, 0, 0);
  }
  
  private renderTask(ctx: CanvasRenderingContext2D, task: RenderTask): void {
    const bitmap = this.imageCache.get(task.imageUrl);
    if (!bitmap) return;
    
    ctx.save();
    ctx.translate(task.x, task.y);
    ctx.rotate((task.rotation * Math.PI) / 180);
    ctx.scale(task.scale, task.scale);
    ctx.globalAlpha = task.opacity;
    ctx.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);
    ctx.restore();
  }
  
  // Cleanup
  destroy(): void {
    this.imageCache.forEach(bitmap => bitmap.close());
    this.imageCache.clear();
  }
}
```

### Debounced Compatibility Check

```typescript
// Debounce expensive operations

import debounce from 'lodash/debounce';

// Debounced compatibility fetch (wait for user to stop selecting)
const fetchCompatiblePartsDebounced = debounce(
  async (selectedIds: string[], targetSlot: string) => {
    const parts = await trpc.builder.getCompatibleParts.query({
      selectedPartIds: selectedIds,
      targetSlot,
    });
    useBuilderStore.setState({ compatibleParts: parts });
  },
  300 // Wait 300ms after last selection change
);

// Debounced preview generation (expensive operation)
const generatePreviewDebounced = debounce(
  async (selectedIds: string[]) => {
    const preview = await trpc.builder.generatePreview.mutate({
      selectedPartIds: selectedIds,
    });
    useBuilderStore.setState({ previewUrl: preview.url });
  },
  500 // Wait 500ms for preview generation
);
```

---

## 📊 Monitoring & Metrics

### Web Vitals Tracking

```typescript
// apps/web/lib/analytics/web-vitals.ts

import { onCLS, onFID, onLCP, onFCP, onTTFB } from 'web-vitals';

type Metric = {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  id: string;
};

function sendToAnalytics(metric: Metric) {
  // Send to your analytics service
  const body = JSON.stringify({
    name: metric.name,
    value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
    rating: metric.rating,
    page: window.location.pathname,
    timestamp: Date.now(),
  });

  // Use sendBeacon for reliability
  if (navigator.sendBeacon) {
    navigator.sendBeacon('/api/analytics/vitals', body);
  } else {
    fetch('/api/analytics/vitals', {
      body,
      method: 'POST',
      keepalive: true,
    });
  }
}

export function reportWebVitals() {
  onCLS(sendToAnalytics);
  onFID(sendToAnalytics);
  onLCP(sendToAnalytics);
  onFCP(sendToAnalytics);
  onTTFB(sendToAnalytics);
}
```

### Performance Budget

```javascript
// performance-budget.json

{
  "resourceSizes": [
    {
      "resourceType": "script",
      "budget": 300 // KB (gzipped)
    },
    {
      "resourceType": "stylesheet",
      "budget": 50
    },
    {
      "resourceType": "image",
      "budget": 500
    },
    {
      "resourceType": "font",
      "budget": 100
    },
    {
      "resourceType": "total",
      "budget": 1000
    }
  ],
  "resourceCounts": [
    {
      "resourceType": "script",
      "budget": 15
    },
    {
      "resourceType": "third-party",
      "budget": 5
    }
  ],
  "timings": [
    {
      "metric": "first-contentful-paint",
      "budget": 1500
    },
    {
      "metric": "largest-contentful-paint",
      "budget": 2500
    },
    {
      "metric": "interactive",
      "budget": 3500
    },
    {
      "metric": "total-blocking-time",
      "budget": 300
    }
  ]
}
```

---

## 🚀 SSR/SSG Strategy

### Rendering Strategy by Page

| Page | Strategy | Revalidation | Notes |
|------|----------|--------------|-------|
| Homepage | ISR | 60 seconds | Frequently updated |
| Product List | ISR | 300 seconds | Category-based |
| Product Detail | ISR | 600 seconds | On-demand invalidation |
| Builder | CSR | N/A | Highly interactive |
| Cart | CSR | N/A | User-specific |
| Checkout | CSR | N/A | Security-sensitive |
| Account | CSR | N/A | User-specific |
| Admin | CSR | N/A | Protected routes |
| Static Pages | SSG | Deploy | About, FAQ, etc. |

### ISR Implementation

```typescript
// apps/web/app/products/[slug]/page.tsx

import { notFound } from 'next/navigation';
import { Product } from '@/lib/mongoose';

// Generate static params for popular products
export async function generateStaticParams() {
  const products = await Product.find({ status: 'ACTIVE', isFeatured: true })
    .select('slug')
    .limit(100); // Pre-render top 100
  
  return products.map((product) => ({
    slug: product.slug,
  }));
}

// Revalidate every 10 minutes
export const revalidate = 600;

// Page component
export default async function ProductPage({
  params,
}: {
  params: { slug: string };
}) {
  const product = await Product.findOne({ slug: params.slug, status: 'ACTIVE' })
    .populate('images')
    .populate('partType')
    .populate('category');
  
  if (!product) {
    notFound();
  }
  
  return <ProductDetail product={product} />;
}

// On-demand revalidation API
// apps/web/app/api/revalidate/route.ts
import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const { secret, path, tag } = await request.json();
  
  if (secret !== process.env.REVALIDATION_SECRET) {
    return NextResponse.json({ error: 'Invalid secret' }, { status: 401 });
  }
  
  if (path) {
    revalidatePath(path);
  }
  
  if (tag) {
    revalidateTag(tag);
  }
  
  return NextResponse.json({ revalidated: true });
}
```

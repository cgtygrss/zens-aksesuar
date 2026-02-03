# Zens Aksesuar - Infrastructure & Deployment

## 🏗️ Infrastructure Overview

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              PRODUCTION INFRASTRUCTURE                               │
└─────────────────────────────────────────────────────────────────────────────────────┘

                                   ┌───────────────────┐
                                   │      Users        │
                                   │  (zensaksesuar.com) │
                                   └─────────┬─────────┘
                                             │
                                             ▼
                              ┌──────────────────────────┐
                              │       Cloudflare         │
                              │  • DNS                   │
                              │  • SSL/TLS               │
                              │  • DDoS Protection       │
                              │  • WAF                   │
                              │  • CDN (Static Assets)   │
                              └────────────┬─────────────┘
                                           │
                    ┌──────────────────────┴──────────────────────┐
                    │                                             │
                    ▼                                             ▼
         ┌──────────────────┐                          ┌──────────────────┐
         │  Vercel Edge     │                          │   CloudFront     │
         │  (Next.js App)   │                          │   (Images/Media) │
         │                  │                          │                  │
         │  • SSR/ISR       │                          │  • S3 Origin     │
         │  • API Routes    │                          │  • WebP/AVIF     │
         │  • Edge Functions│                          │  • Long Cache    │
         └────────┬─────────┘                          └──────────────────┘
                  │
    ┌─────────────┴─────────────────────────────────────────┐
    │                                                        │
    ▼                                                        ▼
┌─────────────────┐                              ┌─────────────────────┐
│   MongoDB       │                              │    Upstash Redis    │
│   Atlas         │                              │                     │
│                 │                              │  • Session Store    │
│  • Primary DB   │                              │  • Cache Layer      │
│  • Replica Set  │                              │  • Rate Limiting    │
│  • Auto-scaling │                              │  • Cart (Guest)     │
│                 │                              │                     │
└─────────────────┘                              └─────────────────────┘
    │
    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        EXTERNAL SERVICES                             │
├─────────────────┬─────────────────┬─────────────────────────────────┤
│   Albaraka      │    Resend       │    DHL API                      │
│   Sanal POS     │    (Emails)     │    (Shipping)                   │
└─────────────────┴─────────────────┴─────────────────────────────────┘
```

---

## 🌐 Domain & DNS Configuration

### Cloudflare DNS Settings

```
# DNS Records
TYPE    NAME              VALUE                           PROXY
A       @                 76.76.21.21 (Vercel)           ✓ Proxied
CNAME   www               cname.vercel-dns.com           ✓ Proxied
CNAME   cdn               d1234567890.cloudfront.net     ✓ Proxied
MX      @                 mx1.improvmx.com (Priority: 10)
TXT     @                 v=spf1 include:_spf.google.com ~all
TXT     _dmarc            v=DMARC1; p=quarantine; rua=mailto:dmarc@zensaksesuar.com
```

### Cloudflare Settings

```yaml
# Security Level
Security Level: Medium

# SSL/TLS
SSL Mode: Full (Strict)
Minimum TLS Version: 1.2
Always Use HTTPS: On
HSTS: Enabled (max-age: 31536000, includeSubDomains, preload)

# Speed
Auto Minify: JavaScript, CSS, HTML
Brotli: On
Early Hints: On
Rocket Loader: Off (conflicts with Next.js)

# Caching
Browser Cache TTL: Respect Existing Headers
Cache Level: Standard

# Page Rules
1. zensaksesuar.com/api/*
   - Security Level: High
   - Cache Level: Bypass

2. zensaksesuar.com/_next/static/*
   - Cache Level: Cache Everything
   - Edge Cache TTL: 1 month

3. cdn.zensaksesuar.com/*
   - Cache Level: Cache Everything
   - Edge Cache TTL: 1 year
```

---

## 🚀 Vercel Deployment

### Project Configuration

```json
// vercel.json
{
  "framework": "nextjs",
  "buildCommand": "pnpm build",
  "installCommand": "pnpm install",
  "regions": ["fra1"], // Frankfurt - closest to Turkey
  "crons": [
    {
      "path": "/api/cron/cleanup-carts",
      "schedule": "0 3 * * *"
    },
    {
      "path": "/api/cron/sync-inventory",
      "schedule": "*/30 * * * *"
    }
  ],
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        { "key": "Access-Control-Allow-Origin", "value": "https://zensaksesuar.com" },
        { "key": "X-Content-Type-Options", "value": "nosniff" }
      ]
    }
  ]
}
```

### Environment Variables (Vercel)

```bash
# Database
MONGODB_URI="mongodb+srv://..."

# Authentication
NEXTAUTH_URL="https://zensaksesuar.com"
NEXTAUTH_SECRET="..."
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."

# Redis
UPSTASH_REDIS_URL="https://..."
UPSTASH_REDIS_TOKEN="..."

# Payment (Albaraka Sanal POS)
ALBARAKA_MERCHANT_ID="..."
ALBARAKA_TERMINAL_ID="..."
ALBARAKA_POSNET_ID="..."
ALBARAKA_API_KEY="..."
ALBARAKA_API_URL="https://sanalpos.albarakaturk.com.tr"

# Shipping (DHL)
DHL_API_KEY="..."
DHL_API_SECRET="..."
DHL_ACCOUNT_NUMBER="..."
DHL_API_URL="https://api-eu.dhl.com"

# Storage
AWS_ACCESS_KEY_ID="..."
AWS_SECRET_ACCESS_KEY="..."
AWS_REGION="eu-central-1"
AWS_BUCKET="zens-assets"
CLOUDFRONT_DOMAIN="d1234567890.cloudfront.net"

# Email
RESEND_API_KEY="..."

# Monitoring
SENTRY_DSN="..."
SENTRY_AUTH_TOKEN="..."

# Analytics
NEXT_PUBLIC_GA_ID="G-..."

# Feature Flags
NEXT_PUBLIC_ENABLE_BUILDER="true"
```

### Deployment Workflow

```yaml
# .github/workflows/deploy.yml

name: Deploy to Vercel

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  VERCEL_ORG_ID: ${{ secrets.VERCEL_ORG_ID }}
  VERCEL_PROJECT_ID: ${{ secrets.VERCEL_PROJECT_ID }}

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
        with:
          version: 8
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
      - run: pnpm install
      - run: pnpm lint
      - run: pnpm type-check
      - run: pnpm test

  deploy-preview:
    needs: test
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
      - run: pnpm install
      - run: pnpm vercel pull --yes --environment=preview --token=${{ secrets.VERCEL_TOKEN }}
      - run: pnpm vercel build --token=${{ secrets.VERCEL_TOKEN }}
      - run: pnpm vercel deploy --prebuilt --token=${{ secrets.VERCEL_TOKEN }}

  deploy-production:
    needs: test
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
      - run: pnpm install
      - run: pnpm vercel pull --yes --environment=production --token=${{ secrets.VERCEL_TOKEN }}
      - run: pnpm vercel build --prod --token=${{ secrets.VERCEL_TOKEN }}
      - run: pnpm vercel deploy --prebuilt --prod --token=${{ secrets.VERCEL_TOKEN }}
```

---

## 🗄️ Database Setup (MongoDB Atlas)

### Initial Setup

```bash
# Install MongoDB CLI tools
brew tap mongodb/brew
brew install mongodb-database-tools
brew install mongosh

# Connect to MongoDB Atlas
mongosh "mongodb+srv://cluster0.xxxxx.mongodb.net/zens" --apiVersion 1 --username admin
```

### Connection Configuration

```typescript
// lib/mongodb.ts

import { MongoClient, Db } from 'mongodb';

const uri = process.env.MONGODB_URI!;
const options = {
  maxPoolSize: 10,
  minPoolSize: 5,
  maxIdleTimeMS: 60000,
  connectTimeoutMS: 10000,
  socketTimeoutMS: 45000,
};

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === 'development') {
  // Use global variable to preserve connection across HMR
  let globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>;
  };

  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri, options);
    globalWithMongo._mongoClientPromise = client.connect();
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

export async function getDatabase(): Promise<Db> {
  const client = await clientPromise;
  return client.db('zens');
}

export default clientPromise;
```

### Database Collections

```typescript
// Database structure
Collections:
  - users
  - products
  - product_variants
  - categories
  - compatibility_rules
  - carts
  - orders
  - order_items
  - addresses
  - reviews
  - discount_codes
```

### Indexes

```javascript
// MongoDB indexes for optimal performance
db.products.createIndex({ slug: 1 }, { unique: true });
db.products.createIndex({ categoryId: 1, status: 1 });
db.products.createIndex({ "translations.locale": 1 });
db.products.createIndex({ createdAt: -1 });

db.orders.createIndex({ userId: 1, createdAt: -1 });
db.orders.createIndex({ orderNumber: 1 }, { unique: true });
db.orders.createIndex({ status: 1 });

db.compatibility_rules.createIndex({ baseProductId: 1, componentProductId: 1 });

db.users.createIndex({ email: 1 }, { unique: true });
```

### Backup Strategy

```yaml
# MongoDB Atlas handles automatic backups

Automatic Backups:
  - Continuous backups (M10+ clusters)
  - Daily snapshots (7 days retention)
  - Point-in-time recovery

Manual Backups:
  - Weekly mongodump to S3
  - Before major deployments

# Backup command
mongodump --uri="mongodb+srv://..." --out=/backup/$(date +%Y%m%d)
```

---

## 🔴 Redis Setup (Upstash)

### Configuration

```typescript
// lib/redis.ts

import { Redis } from '@upstash/redis';

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_URL!,
  token: process.env.UPSTASH_REDIS_TOKEN!,
  automaticDeserialization: true,
});

// Regional replication for Turkey
// Upstash Global Database with read replicas
// Primary: Frankfurt, Replica: Istanbul
```

### Cache Eviction Policy

```
Eviction Policy: volatile-lru
Max Memory: 512MB (Scale as needed)

Key Patterns:
- session:* - TTL: 24 hours
- cart:* - TTL: 30 days
- products:* - TTL: 1 hour
- cache:* - TTL: varies
- rate:* - TTL: 1-15 minutes
```

---

## 📦 Asset Storage (S3 + CloudFront)

### S3 Bucket Configuration

```json
// Bucket Policy
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "CloudFrontAccess",
      "Effect": "Allow",
      "Principal": {
        "Service": "cloudfront.amazonaws.com"
      },
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::zens-assets/*",
      "Condition": {
        "StringEquals": {
          "AWS:SourceArn": "arn:aws:cloudfront::123456789:distribution/EDFDVBD6EXAMPLE"
        }
      }
    }
  ]
}
```

### CloudFront Distribution

```yaml
Origin:
  Domain: zens-assets.s3.eu-central-1.amazonaws.com
  Origin Access Control: Enabled
  
Cache Behavior:
  Path: /*
  Viewer Protocol Policy: HTTPS Only
  Allowed Methods: GET, HEAD
  Cache Policy: CachingOptimized
  
  Custom Headers:
    Cache-Control: public, max-age=31536000, immutable
  
  Compress Objects: Yes
  
Price Class: PriceClass_100 (Edge locations in Europe & North America)
```

### Image Upload Service

```typescript
// services/storage/upload.ts

import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export async function getUploadUrl(
  key: string,
  contentType: string
): Promise<{ uploadUrl: string; publicUrl: string }> {
  const command = new PutObjectCommand({
    Bucket: process.env.AWS_BUCKET!,
    Key: key,
    ContentType: contentType,
    CacheControl: 'public, max-age=31536000, immutable',
  });

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });
  const publicUrl = `https://${process.env.CLOUDFRONT_DOMAIN}/${key}`;

  return { uploadUrl, publicUrl };
}
```

---

## 📧 Email Service (Resend)

### Configuration

```typescript
// services/email/config.ts

import { Resend } from 'resend';

export const resend = new Resend(process.env.RESEND_API_KEY);

// Verified sending domain: zensaksesuar.com
// Email types and their from addresses:
// - Orders: siparisler@zensaksesuar.com
// - Support: destek@zensaksesuar.com
// - Marketing: merhaba@zensaksesuar.com
// - Security: guvenlik@zensaksesuar.com
```

### Domain Verification (DNS)

```
# Resend DNS Records
TYPE    NAME                          VALUE
TXT     resend._domainkey             k=rsa; p=...
CNAME   bounces                       feedback-smtp.eu-west-1.amazonses.com
```

---

## 📊 Monitoring & Logging

### Sentry Configuration

```typescript
// sentry.server.config.ts

import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.VERCEL_ENV || 'development',
  
  // Performance
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  
  // Error filtering
  ignoreErrors: [
    'ResizeObserver loop limit exceeded',
    'Non-Error promise rejection captured',
  ],
  
  // Release tracking
  release: process.env.VERCEL_GIT_COMMIT_SHA,
});
```

### Uptime Monitoring

```yaml
# Better Uptime / Checkly configuration

Monitors:
  - name: Homepage
    url: https://zensaksesuar.com
    interval: 1 minute
    assertions:
      - status: 200
      - responseTime: < 3000ms

  - name: API Health
    url: https://zensaksesuar.com/api/health
    interval: 1 minute
    assertions:
      - status: 200
      - jsonPath: $.status = "healthy"

  - name: Checkout Flow
    type: browser
    script: |
      await page.goto('https://zensaksesuar.com')
      await page.click('[data-testid="shop-now"]')
      await expect(page).toHaveURL(/products/)
```

### Log Management

```typescript
// lib/logger.ts

import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: process.env.NODE_ENV !== 'production',
    },
  },
});

// Structured logging
logger.info({ orderId: order.id, amount: order.total }, 'Order created');
logger.error({ err, userId: user.id }, 'Payment failed');
```

---

## 🔄 CI/CD Pipeline

### Complete Workflow

```yaml
# .github/workflows/ci.yml

name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  # Quality checks
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
      
      - run: pnpm install
      - run: pnpm lint
      - run: pnpm type-check
      - run: pnpm format:check

  # Unit & Integration tests
  test:
    runs-on: ubuntu-latest
    needs: quality
    services:
      mongodb:
        image: mongo:7
        ports:
          - 27017:27017
      redis:
        image: redis:7
        ports:
          - 6379:6379
    
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
      
      - run: pnpm install
      - run: pnpm test
        env:
          MONGODB_URI: mongodb://localhost:27017/test
          REDIS_URL: redis://localhost:6379

  # E2E tests
  e2e:
    runs-on: ubuntu-latest
    needs: test
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
      
      - run: pnpm install
      - run: pnpm playwright install --with-deps
      - run: pnpm e2e
        env:
          BASE_URL: ${{ secrets.PREVIEW_URL }}

  # Build
  build:
    runs-on: ubuntu-latest
    needs: [quality, test]
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
      
      - run: pnpm install
      - run: pnpm build
        env:
          SKIP_ENV_VALIDATION: true

  # Deploy
  deploy:
    runs-on: ubuntu-latest
    needs: [build]
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

---

## 🛡️ Disaster Recovery

### Backup Procedures

```yaml
Database Backups:
  Automatic:
    - Supabase daily snapshots (7 days retention)
    - Point-in-time recovery enabled
  
  Manual:
    Frequency: Weekly
    Script: scripts/backup-db.sh
    Storage: S3 (zens-backups bucket)
    Retention: 90 days

Media Backups:
  - S3 versioning enabled
  - Cross-region replication to eu-west-1
  - Retention: 30 days for deleted objects

Redis:
  - Upstash automatic persistence
  - Cache can be rebuilt from database
```

### Recovery Procedures

```bash
# Database restore from Supabase
# Via Supabase Dashboard: Database > Backups > Restore

# Manual restore from pg_dump
pg_restore --clean --if-exists -d $DATABASE_URL backup.dump

# Redis restore
# Redis is ephemeral cache - rebuild on next request

# Full disaster recovery
1. Provision new Supabase project
2. Restore database from backup
3. Update DNS to new Vercel deployment
4. Verify all services connected
5. Run smoke tests
```

---

## 📈 Scaling Strategy

### Current Scale Targets

```yaml
Target Metrics:
  Concurrent Users: 1,000
  Requests/Second: 100
  Database Connections: 50
  Cache Hit Rate: >85%
  
Infrastructure:
  Vercel: Pro Plan (unlimited requests)
  Supabase: Pro Plan (8GB RAM, 100GB storage)
  Upstash: Pro Plan (10GB, 50k commands/day)
  CloudFront: Standard (pay-per-use)
```

### Growth Path

```yaml
Phase 1 (Current): Basic Infrastructure
  - Single region deployment
  - Shared database
  - Basic caching

Phase 2 (10x Traffic):
  - Add read replicas
  - Increase Redis capacity
  - Enable ISR more aggressively
  - Add request coalescing

Phase 3 (100x Traffic):
  - Multi-region deployment
  - Database sharding
  - Dedicated infrastructure
  - Custom CDN configuration
```

---

## 🔧 Local Development

### Prerequisites

```bash
# Required tools
- Node.js 20+
- pnpm 8+
- Docker & Docker Compose
- Git
```

### Setup

```bash
# Clone repository
git clone git@github.com:zens-aksesuar/zens-aksesuar.git
cd zens-aksesuar

# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env.local

# Start local services
docker-compose up -d

# Seed database
pnpm db:seed

# Start development server
pnpm dev
```

### Docker Compose

```yaml
# docker-compose.yml

version: '3.8'

services:
  mongodb:
    image: mongo:7
    ports:
      - '27017:27017'
    environment:
      MONGO_INITDB_ROOT_USERNAME: zens
      MONGO_INITDB_ROOT_PASSWORD: zens
      MONGO_INITDB_DATABASE: zens
    volumes:
      - mongodb_data:/data/db

  redis:
    image: redis:7-alpine
    ports:
      - '6379:6379'
    volumes:
      - redis_data:/data

  mailhog:
    image: mailhog/mailhog
    ports:
      - '1025:1025' # SMTP
      - '8025:8025' # Web UI

volumes:
  mongodb_data:
  redis_data:
```

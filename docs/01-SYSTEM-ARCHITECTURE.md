# Zens Aksesuar - System Architecture

## 🎯 Executive Summary

**Zens** is a premium modular jewelry e-commerce platform that allows customers to design their own jewelry by combining compatible parts. The platform features a visual jewelry builder as its core differentiator, complete e-commerce functionality, and enterprise-grade security.

---

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                                    USERS                                             │
│                          (Customers, Admins, Guests)                                │
└─────────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              EDGE LAYER (Cloudflare)                                 │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐        │
│  │   CDN/Cache   │  │   DDoS Prot.  │  │   WAF Rules   │  │  SSL/TLS 1.3  │        │
│  └───────────────┘  └───────────────┘  └───────────────┘  └───────────────┘        │
└─────────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                            HOSTING LAYER (Vercel)                                    │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐│
│  │                         NEXT.JS 14 APPLICATION                                   ││
│  │  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐    ││
│  │  │   Customer    │  │    Admin      │  │   API Routes  │  │  Middleware   │    ││
│  │  │   Frontend    │  │   Dashboard   │  │   (tRPC)      │  │  (Security)   │    ││
│  │  └───────────────┘  └───────────────┘  └───────────────┘  └───────────────┘    ││
│  └─────────────────────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────────────────┘
                                        │
                    ┌───────────────────┼───────────────────┐
                    ▼                   ▼                   ▼
┌───────────────────────┐  ┌───────────────────────┐  ┌───────────────────────┐
│   DATABASE LAYER      │  │     CACHE LAYER       │  │   STORAGE LAYER       │
│   (MongoDB Atlas)     │  │      (Upstash)        │  │      (AWS S3)         │
│  ┌─────────────────┐  │  │  ┌─────────────────┐  │  │  ┌─────────────────┐  │
│  │    MongoDB      │  │  │  │     Redis       │  │  │  │  S3 Buckets     │  │
│  │                 │  │  │  │                 │  │  │  │                 │  │
│  │  • Products     │  │  │  │  • Sessions     │  │  │  │  • Images       │  │
│  │  • Orders       │  │  │  │  • Cart         │  │  │  │  • Previews     │  │
│  │  • Users        │  │  │  │  • Rate Limits  │  │  │  │  • Documents    │  │
│  │  • Compat Rules │  │  │  │  • Cache        │  │  │  │                 │  │
│  └─────────────────┘  │  │  └─────────────────┘  │  │  └─────────────────┘  │
└───────────────────────┘  └───────────────────────┘  └───────────────────────┘
                                        │
                    ┌───────────────────┼───────────────────┐
                    ▼                   ▼                   ▼
┌───────────────────────┐  ┌───────────────────────┐  ┌───────────────────────┐
│   PAYMENT SERVICES    │  │   EMAIL SERVICES      │  │   SHIPPING SERVICES   │
│  ┌─────────────────┐  │  │  ┌─────────────────┐  │  │  ┌─────────────────┐  │
│  │Albaraka Sanal   │  │  │  │     Resend      │  │  │  │   DHL API       │  │
│  │     POS         │  │  │  │                 │  │  │  │                 │  │
│  └─────────────────┘  │  │  └─────────────────┘  │  │  └─────────────────┘  │
└───────────────────────┘  └───────────────────────┘  └───────────────────────┘
```

---

## 💻 Technology Stack

### Frontend

| Technology | Purpose | Why Chosen |
|------------|---------|------------|
| **Next.js 14** | Full-stack React framework | App Router, Server Components, API routes, ISR, excellent DX |
| **React 18** | UI library | Industry standard, component ecosystem, concurrent features |
| **TypeScript** | Type safety | Fewer bugs, better DX, self-documenting code |
| **Tailwind CSS** | Styling | Rapid development, consistent design, small bundle |
| **Framer Motion** | Animations | Premium feel, smooth transitions |
| **Zustand** | State management | Lightweight, simple API, TypeScript support |
| **TanStack Query** | Server state | Caching, sync, optimistic updates |
| **React Hook Form** | Forms | Performance, validation, minimal re-renders |
| **Zod** | Validation | TypeScript-first, runtime validation |

### Backend

| Technology | Purpose | Why Chosen |
|------------|---------|------------|
| **Next.js API Routes** | API layer | Serverless, co-located with frontend |
| **tRPC** | Type-safe API | End-to-end type safety, no codegen |
| **Mongoose** | ODM | Schema validation, TypeScript support |
| **MongoDB** | Database | Flexible schema, embedded documents, scalable |
| **Upstash Redis** | Caching/Sessions | Serverless Redis, rate limiting |
| **Auth.js (NextAuth)** | Authentication | Flexible, secure, OAuth support |

### Infrastructure

| Technology | Purpose | Why Chosen |
|------------|---------|------------|
| **Vercel** | Hosting | Next.js optimization, edge functions, CI/CD |
| **Cloudflare** | CDN/WAF | Global CDN, DDoS protection, edge caching |
| **MongoDB Atlas** | Database hosting | Managed MongoDB, auto-scaling, global clusters |
| **AWS S3** | File storage | Reliable, cost-effective, CDN integration |
| **CloudFront** | Asset CDN | Fast image delivery, edge caching |

### Third-Party Services

| Service | Purpose |
|---------|---------|
| **Albaraka Sanal POS** | Payment processing (Turkey) |
| **Resend** | Transactional emails |
| **Sentry** | Error monitoring |
| **DHL** | Shipping carrier |
| **Google Analytics** | Analytics |

---

## 📁 Project Structure

```
zens-aksesuar/
├── apps/
│   └── web/                          # Next.js application
│       ├── app/                      # App Router pages
│       │   ├── (shop)/               # Customer-facing routes
│       │   │   ├── page.tsx          # Homepage
│       │   │   ├── builder/          # Jewelry builder
│       │   │   ├── products/         # Product catalog
│       │   │   ├── cart/             # Shopping cart
│       │   │   ├── checkout/         # Checkout flow
│       │   │   └── account/          # User account
│       │   ├── (admin)/              # Admin routes
│       │   │   └── admin/            # Admin dashboard
│       │   ├── (auth)/               # Auth routes
│       │   │   └── auth/             # Login, register
│       │   ├── api/                  # API routes
│       │   │   ├── trpc/             # tRPC handler
│       │   │   └── webhooks/         # Webhook handlers
│       │   ├── layout.tsx            # Root layout
│       │   └── globals.css           # Global styles
│       ├── components/               # React components
│       │   ├── ui/                   # Base UI components
│       │   ├── layout/               # Layout components
│       │   ├── builder/              # Jewelry builder
│       │   ├── products/             # Product components
│       │   ├── cart/                 # Cart components
│       │   ├── checkout/             # Checkout components
│       │   └── admin/                # Admin components
│       ├── lib/                      # Utilities
│       │   ├── trpc/                 # tRPC client
│       │   ├── auth/                 # Auth utilities
│       │   └── utils/                # Helper functions
│       ├── stores/                   # Zustand stores
│       ├── hooks/                    # Custom hooks
│       └── styles/                   # Additional styles
│
├── packages/
│   ├── api/                          # API layer (tRPC)
│   │   ├── src/
│   │   │   ├── routers/              # tRPC routers
│   │   │   │   ├── products.ts
│   │   │   │   ├── cart.ts
│   │   │   │   ├── orders.ts
│   │   │   │   ├── builder.ts
│   │   │   │   ├── auth.ts
│   │   │   │   └── admin/
│   │   │   ├── services/             # Business logic
│   │   │   │   ├── compatibility/
│   │   │   │   ├── payment/
│   │   │   │   ├── shipping/
│   │   │   │   └── email/
│   │   │   └── lib/                  # Shared utilities
│   │   └── index.ts
│   │
│   ├── database/                     # Database layer
│   │   ├── models/                   # Mongoose models
│   │   │   ├── index.ts              # Export all models
│   │   │   ├── user.ts
│   │   │   ├── product.ts
│   │   │   ├── order.ts
│   │   │   └── ...
│   │   ├── seed.ts                   # Seed data
│   │   └── src/
│   │       └── client.ts             # MongoDB client
│   │
│   ├── email/                        # Email templates
│   │   ├── src/
│   │   │   ├── templates/            # React Email templates
│   │   │   └── service.ts            # Email service
│   │   └── index.ts
│   │
│   ├── ui/                           # Shared UI components
│   │   ├── src/
│   │   │   └── components/
│   │   └── index.ts
│   │
│   └── config/                       # Shared configuration
│       ├── eslint/
│       ├── typescript/
│       └── tailwind/
│
├── locales/                          # i18n translations
│   ├── tr/
│   └── en/
│
├── public/                           # Static assets
│   ├── fonts/
│   ├── images/
│   └── icons/
│
├── docs/                             # Documentation
│
├── turbo.json                        # Turborepo config
├── package.json                      # Root package.json
└── pnpm-workspace.yaml               # pnpm workspaces
```

---

## 🔄 Data Flow

### Jewelry Builder Flow

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              JEWELRY BUILDER DATA FLOW                               │
└─────────────────────────────────────────────────────────────────────────────────────┘

1. USER SELECTS JEWELRY TYPE
   │
   ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  Frontend (Zustand)                                                                  │
│  ├── Set jewelryType in store                                                       │
│  ├── Fetch slot configuration                                                        │
│  └── Initialize empty build state                                                    │
└─────────────────────────────────────────────────────────────────────────────────────┘
   │
   ▼
2. USER BROWSES PARTS FOR SLOT
   │
   ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  API Request: trpc.builder.getCompatibleParts                                        │
│  ├── Input: { selectedPartIds: [], targetSlot: "chain" }                            │
│  │                                                                                   │
│  │  Server (tRPC Router)                                                             │
│  │  ├── Fetch products for slot                                                      │
│  │  ├── For each product:                                                            │
│  │  │   └── CompatibilityEngine.canAddProduct(product, currentBuild)                │
│  │  │       ├── Check INCOMPATIBLE rules                                             │
│  │  │       ├── Check COMPATIBLE rules                                               │
│  │  │       └── Return { isCompatible, reason }                                      │
│  │  └── Return filtered products with compatibility status                           │
│  │                                                                                   │
│  └── Response: Product[] with compatibility flags                                    │
└─────────────────────────────────────────────────────────────────────────────────────┘
   │
   ▼
3. USER SELECTS A PART
   │
   ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  Frontend (Zustand + Canvas)                                                         │
│  ├── Add part to selectedParts map                                                   │
│  ├── Update subtotal                                                                 │
│  ├── Queue canvas layer update                                                       │
│  │   ├── Load product preview image (cached)                                         │
│  │   ├── Calculate position based on slot                                            │
│  │   └── Render with animation                                                       │
│  └── Trigger compatibility refetch for other slots                                   │
└─────────────────────────────────────────────────────────────────────────────────────┘
   │
   ▼
4. USER COMPLETES BUILD & ADDS TO CART
   │
   ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  Validation: trpc.builder.validateBuild                                              │
│  ├── Check all required slots filled                                                 │
│  ├── Check all parts still compatible                                                │
│  ├── Check stock availability                                                        │
│  └── Return { isValid, errors, warnings }                                            │
│                                                                                      │
│  If valid:                                                                           │
│  ├── Generate final preview image (Sharp.js → S3)                                   │
│  └── Add to cart as bundle:                                                          │
│      {                                                                               │
│        isBundle: true,                                                               │
│        bundleData: {                                                                 │
│          parts: [...selectedParts],                                                  │
│          previewImage: "https://cdn.../preview.webp"                                │
│        }                                                                             │
│      }                                                                               │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

### Order Flow

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                                   ORDER FLOW                                         │
└─────────────────────────────────────────────────────────────────────────────────────┘

CART → CHECKOUT INFO → SHIPPING → PAYMENT → CONFIRMATION

1. CHECKOUT INITIATION
   │
   ├── Validate cart items (stock, prices)
   ├── Calculate totals (subtotal, shipping, tax, discounts)
   └── Create pending order in database

2. PAYMENT PROCESSING
   │
   ├── Create Albaraka Sanal POS payment form
   │   └── Redirect to secure Albaraka payment page
   ├── User enters card details (on Albaraka servers)
   ├── 3D Secure authentication (required)
   └── Albaraka processes payment

3. PAYMENT CONFIRMATION (Callback)
   │
   ├── Verify callback hash
   ├── Update order status to CONFIRMED
   ├── Finalize stock deductions
   ├── Increment coupon usage
   └── Create order history entry

4. POST-ORDER ACTIONS
   │
   ├── Send order confirmation email (Resend)
   ├── Clear user's cart
   ├── Log analytics event
   └── Notify admin (if needed)

5. FULFILLMENT
   │
   ├── Admin processes order
   ├── Create shipment with DHL API
   ├── Update order status to SHIPPED
   ├── Send shipping notification email
   └── Track delivery status via DHL
```

---

## 🔐 Security Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              SECURITY LAYERS                                         │
└─────────────────────────────────────────────────────────────────────────────────────┘

LAYER 1: EDGE (Cloudflare)
├── DDoS Protection (L3/L4/L7)
├── WAF Rules (SQL injection, XSS, etc.)
├── Rate Limiting (per-route)
├── Bot Management
└── SSL/TLS Termination

LAYER 2: APPLICATION (Next.js Middleware)
├── Security Headers (CSP, HSTS, etc.)
├── CSRF Protection
├── Request Validation
└── Session Management

LAYER 3: API (tRPC)
├── Input Validation (Zod)
├── Authentication Checks
├── Authorization (RBAC)
├── Rate Limiting (per-user)
└── Audit Logging

LAYER 4: DATA
├── Encrypted Connections (TLS)
├── Password Hashing (bcrypt)
├── PII Handling (KVKK/GDPR)
└── Backup Encryption

LAYER 5: PAYMENT (PCI-DSS)
├── No Card Data Storage
├── Albaraka Secure Payment Page
├── 3D Secure Authentication
└── Tokenization
```

---

## 📊 Scalability Considerations

### Current Scale (Launch)
- ~1,000 daily visitors
- ~100 orders/day
- ~500 products
- 2 admin users

### Growth Strategy

| Stage | Traffic | Infrastructure Changes |
|-------|---------|------------------------|
| Launch | 1K/day | Vercel Hobby/Pro, MongoDB Atlas Free |
| Growth | 10K/day | Vercel Pro, MongoDB Atlas Dedicated, Redis |
| Scale | 100K/day | Vercel Enterprise, MongoDB Sharding, Multi-region |

### Horizontal Scaling Points
- **Database**: MongoDB Atlas auto-scaling, read replicas, sharding
- **Cache**: Redis cluster, increased memory
- **Storage**: CloudFront edge caching, S3 lifecycle policies
- **Compute**: Vercel scales automatically, edge functions

### Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| TTFB | <200ms | 95th percentile |
| LCP | <2.5s | 75th percentile |
| FID | <100ms | 75th percentile |
| API Response | <500ms | 95th percentile |
| Builder Interaction | <100ms | User-perceived |

---

## 📋 Feature Roadmap

### Phase 1: MVP (Launch) ✓
- [x] Product catalog
- [x] Jewelry builder with compatibility
- [x] Shopping cart
- [x] Checkout with Albaraka Sanal POS
- [x] Order management
- [x] Email notifications (Resend)
- [x] Admin dashboard
- [x] Turkish/English support

### Phase 2: Enhancement (Month 2-3)
- [ ] Customer reviews
- [ ] Wishlist/Favorites
- [ ] Social sharing
- [ ] Advanced search
- [ ] Product recommendations
- [ ] Coupon system improvements
- [ ] Loyalty program

### Phase 3: Growth (Month 4-6)
- [ ] Mobile app (React Native)
- [ ] AR try-on feature
- [ ] Subscription boxes
- [ ] Affiliate program
- [ ] B2B wholesale portal
- [ ] Extended DHL shipping options

### Phase 4: Scale (Month 7+)
- [ ] Multi-currency support
- [ ] Additional payment methods
- [ ] Advanced analytics
- [ ] AI-powered recommendations
- [ ] Inventory forecasting
- [ ] Marketplace features

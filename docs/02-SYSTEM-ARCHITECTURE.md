# System Architecture

## 🏗️ High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLOUDFLARE                                      │
│                    (DDoS Protection, WAF, SSL, CDN)                         │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                                VERCEL EDGE                                   │
│                         (Next.js App + Edge Functions)                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   SSR/SSG   │  │  API Routes │  │   Middleware│  │  Edge Cache │        │
│  │   Pages     │  │   (tRPC)    │  │  (Auth/i18n)│  │             │        │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘        │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                    ┌─────────────────┼─────────────────┐
                    ▼                 ▼                 ▼
┌───────────────────────┐  ┌───────────────────┐  ┌───────────────────────┐
│      POSTGRESQL       │  │       REDIS       │  │     AWS S3 + CDN      │
│   (Primary Database)  │  │  (Cache/Sessions) │  │   (Images/Assets)     │
│                       │  │                   │  │                       │
│  • Users              │  │  • Session data   │  │  • Product images     │
│  • Products           │  │  • Cart cache     │  │  • Builder previews   │
│  • Orders             │  │  • Rate limiting  │  │  • User uploads       │
│  • Compatibility      │  │  • Builder state  │  │                       │
└───────────────────────┘  └───────────────────┘  └───────────────────────────┘
                                      │
                    ┌─────────────────┼─────────────────┐
                    ▼                 ▼                 ▼
┌───────────────────────┐  ┌───────────────────┐  ┌───────────────────────┐
│  ALBARAKA SANAL POS   │  │        DHL        │  │       RESEND          │
│  (Payment Gateway)    │  │     (Shipping)    │  │   (Transactional      │
│                       │  │                   │  │    Email Service)     │
└───────────────────────┘  └───────────────────┘  └───────────────────────────┘
```

---

## 📁 Project Structure

```
zens-aksesuar/
├── apps/
│   ├── web/                          # Next.js Frontend
│   │   ├── app/                      # App Router
│   │   │   ├── (auth)/              # Auth routes group
│   │   │   │   ├── login/
│   │   │   │   ├── register/
│   │   │   │   └── forgot-password/
│   │   │   ├── (shop)/              # Shopping routes
│   │   │   │   ├── products/
│   │   │   │   ├── builder/         # ⭐ Jewelry Builder
│   │   │   │   ├── cart/
│   │   │   │   └── checkout/
│   │   │   ├── (account)/           # User account
│   │   │   │   ├── profile/
│   │   │   │   ├── orders/
│   │   │   │   └── favorites/
│   │   │   ├── admin/               # Admin dashboard
│   │   │   │   ├── products/
│   │   │   │   ├── orders/
│   │   │   │   ├── inventory/
│   │   │   │   ├── customers/
│   │   │   │   └── analytics/
│   │   │   ├── api/                 # API routes
│   │   │   │   ├── trpc/
│   │   │   │   ├── webhooks/
│   │   │   │   └── upload/
│   │   │   ├── [locale]/            # i18n routing
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── components/
│   │   │   ├── ui/                  # Base UI components
│   │   │   ├── layout/              # Layout components
│   │   │   ├── builder/             # ⭐ Builder components
│   │   │   ├── product/             # Product components
│   │   │   ├── cart/                # Cart components
│   │   │   └── admin/               # Admin components
│   │   ├── lib/
│   │   │   ├── api/                 # API utilities
│   │   │   ├── auth/                # Auth utilities
│   │   │   ├── builder/             # ⭐ Builder logic
│   │   │   ├── utils/               # General utilities
│   │   │   └── validations/         # Zod schemas
│   │   ├── hooks/                   # Custom React hooks
│   │   ├── stores/                  # Zustand stores
│   │   ├── styles/                  # Global styles
│   │   ├── locales/                 # i18n translations
│   │   │   ├── tr/
│   │   │   └── en/
│   │   └── public/
│   │       ├── images/
│   │       └── fonts/
│   │
│   └── admin/                       # (Optional) Separate Admin App
│
├── packages/
│   ├── database/                    # Mongoose schemas & connection
│   │   ├── src/
│   │   │   ├── models/              # Mongoose models
│   │   │   │   ├── User.ts
│   │   │   │   ├── Product.ts
│   │   │   │   ├── Order.ts
│   │   │   │   └── index.ts
│   │   │   ├── connection.ts        # MongoDB connection
│   │   │   └── index.ts
│   │   └── package.json
│   │
│   ├── api/                         # tRPC routers
│   │   ├── src/
│   │   │   ├── routers/
│   │   │   │   ├── auth.ts
│   │   │   │   ├── products.ts
│   │   │   │   ├── builder.ts       # ⭐ Builder API
│   │   │   │   ├── cart.ts
│   │   │   │   ├── orders.ts
│   │   │   │   └── admin.ts
│   │   │   ├── context.ts
│   │   │   └── trpc.ts
│   │   └── package.json
│   │
│   ├── ui/                          # Shared UI components
│   │   ├── src/
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── modal.tsx
│   │   │   └── ...
│   │   └── package.json
│   │
│   ├── email/                       # Email templates
│   │   ├── templates/
│   │   │   ├── welcome.tsx
│   │   │   ├── order-confirmation.tsx
│   │   │   ├── shipping-update.tsx
│   │   │   └── password-reset.tsx
│   │   └── package.json
│   │
│   └── config/                      # Shared configurations
│       ├── eslint/
│       ├── typescript/
│       └── tailwind/
│
├── scripts/                         # Utility scripts
│   ├── seed.ts                     # Database seeding
│   └── generate-previews.ts        # Builder preview generation
│
├── docker/                          # Docker configurations
│   ├── Dockerfile
│   └── docker-compose.yml
│
├── docs/                            # Documentation
│   ├── 01-EXECUTIVE-SUMMARY.md
│   ├── 02-SYSTEM-ARCHITECTURE.md
│   ├── 02-DATABASE-SCHEMA.md
│   └── ...
│
├── turbo.json                       # Turborepo config
├── package.json
├── pnpm-workspace.yaml
└── README.md
```

---

## 🔄 Data Flow Architecture

### User Shopping Flow
```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Browse  │ ──▶ │  Build   │ ──▶ │   Cart   │ ──▶ │ Checkout │
│ Products │     │ Jewelry  │     │          │     │          │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
     │                │                │                │
     ▼                ▼                ▼                ▼
┌──────────────────────────────────────────────────────────────┐
│                     NEXT.JS APP ROUTER                        │
│              (Server Components + Client Interactivity)       │
└──────────────────────────────────────────────────────────────┘
     │                │                │                │
     ▼                ▼                ▼                ▼
┌──────────────────────────────────────────────────────────────┐
│                        tRPC API LAYER                         │
│            (Type-safe, Validated, Rate-limited)              │
└──────────────────────────────────────────────────────────────┘
     │                │                │                │
     ▼                ▼                ▼                ▼
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│ Products │     │Compat.   │     │  Cart    │     │  Orders  │
│   DB     │     │ Engine   │     │  Redis   │     │Payment DB│
└──────────┘     └──────────┘     └──────────┘     └──────────┘
```

### Jewelry Builder Data Flow
```
┌─────────────────────────────────────────────────────────────────┐
│                    JEWELRY BUILDER COMPONENT                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ Part        │  │ Compatibility│  │ Live Preview           │  │
│  │ Selector    │  │ Filter       │  │ Canvas                 │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
           │                │                    │
           ▼                ▼                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                      ZUSTAND BUILDER STORE                       │
│  • selectedParts[]     • compatibleParts[]   • previewImage     │
│  • currentStep         • totalPrice          • validationErrors │
└─────────────────────────────────────────────────────────────────┘
           │                │                    │
           ▼                ▼                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                        tRPC API CALLS                            │
│  • getCompatibleParts()  • generatePreview()  • addToCart()     │
└─────────────────────────────────────────────────────────────────┘
           │                │                    │
           ▼                ▼                    ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────────┐
│   COMPATIBILITY   │  │  IMAGE COMPOSER  │  │    CART SERVICE     │
│      ENGINE       │  │    SERVICE       │  │                     │
│                   │  │                  │  │                     │
│ • Rule validation │  │ • Layer stacking │  │ • Bundle creation   │
│ • Part filtering  │  │ • Real-time gen  │  │ • Price calculation │
│ • Suggestion      │  │ • Caching        │  │ • Stock validation  │
└──────────────────┘  └──────────────────┘  └──────────────────────┘
```

---

## 🌐 API Architecture (tRPC)

### Router Structure
```typescript
// Main App Router
const appRouter = createRouter({
  // Public routes
  products: productsRouter,
  categories: categoriesRouter,
  builder: builderRouter,
  
  // Auth required
  auth: authRouter,
  cart: cartRouter,
  orders: ordersRouter,
  user: userRouter,
  favorites: favoritesRouter,
  
  // Admin only
  admin: adminRouter,
});

// Builder Router (Core Feature)
const builderRouter = createRouter({
  // Get all part types for building
  getPartTypes: publicProcedure.query(),
  
  // Get compatible parts based on current selection
  getCompatibleParts: publicProcedure
    .input(z.object({
      selectedPartIds: z.array(z.string()),
      targetSlot: z.enum(['chain', 'charm', 'clasp', 'connector']),
    }))
    .query(),
  
  // Generate preview image for current selection
  generatePreview: publicProcedure
    .input(z.object({
      selectedPartIds: z.array(z.string()),
      angle: z.enum(['front', 'side', 'detail']).optional(),
    }))
    .mutation(),
  
  // Validate complete build before checkout
  validateBuild: publicProcedure
    .input(z.object({
      selectedPartIds: z.array(z.string()),
    }))
    .query(),
  
  // Save build as favorite/wishlist
  saveBuild: protectedProcedure
    .input(z.object({
      name: z.string(),
      selectedPartIds: z.array(z.string()),
    }))
    .mutation(),
});
```

---

## 🔐 Security Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        SECURITY LAYERS                           │
└─────────────────────────────────────────────────────────────────┘

Layer 1: Edge Protection (Cloudflare)
├── DDoS Mitigation
├── Web Application Firewall (WAF)
├── Bot Protection
├── Rate Limiting (Global)
└── SSL/TLS Termination

Layer 2: Application Security (Next.js + Middleware)
├── CSRF Protection (Double Submit Cookie)
├── XSS Prevention (Content Security Policy)
├── Input Validation (Zod schemas)
├── Output Encoding (React default)
└── Secure Headers (Helmet.js)

Layer 3: Authentication (Auth.js)
├── JWT with short expiry (15 min access, 7 day refresh)
├── Secure HTTP-only cookies
├── Session invalidation
├── Multi-factor authentication (future)
└── OAuth providers (Google, Apple)

Layer 4: Authorization
├── Role-based access control (RBAC)
├── Resource ownership validation
├── Admin route protection
└── API endpoint permissions

Layer 5: Data Security
├── Encryption at rest (MongoDB Atlas)
├── Encryption in transit (TLS 1.3)
├── Sensitive data hashing (bcrypt)
├── PII anonymization in logs
└── Regular security audits

Layer 6: Payment Security
├── PCI-DSS compliance (via Albaraka Sanal POS)
├── Never store card data
├── 3D Secure authentication
├── Hash-based signature verification
└── Fraud detection integration
```

---

## 📊 Monitoring & Observability

```
┌─────────────────────────────────────────────────────────────────┐
│                     OBSERVABILITY STACK                          │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────┐  ┌──────────────────┐  ┌──────────────────────┐
│    VERCEL        │  │    SENTRY        │  │    POSTHOG           │
│  Analytics       │  │  Error Tracking  │  │  Product Analytics   │
│                  │  │                  │  │                      │
│ • Performance    │  │ • Exceptions     │  │ • User behavior      │
│ • Core Web Vitals│  │ • Stack traces   │  │ • Funnel analysis    │
│ • Edge metrics   │  │ • User context   │  │ • Feature flags      │
└──────────────────┘  └──────────────────┘  └──────────────────────┘

┌──────────────────┐  ┌──────────────────┐  ┌──────────────────────┐
│    UPTIME ROBOT  │  │    GRAFANA       │  │    CUSTOM ALERTS     │
│  Uptime Monitor  │  │  Dashboards      │  │  Slack/Email         │
│                  │  │                  │  │                      │
│ • Endpoint checks│  │ • DB metrics     │  │ • Order failures     │
│ • SSL monitoring │  │ • API latency    │  │ • Inventory low      │
│ • Response time  │  │ • Cache hit rate │  │ • Payment errors     │
└──────────────────┘  └──────────────────┘  └──────────────────────┘
```

---

## 🚀 Deployment Pipeline

```
┌─────────────────────────────────────────────────────────────────┐
│                      CI/CD PIPELINE                              │
└─────────────────────────────────────────────────────────────────┘

┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Commit  │ ──▶ │  Build   │ ──▶ │   Test   │ ──▶ │  Deploy  │
│          │     │          │     │          │     │          │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
     │                │                │                │
     │                ▼                ▼                ▼
     │         ┌──────────┐     ┌──────────┐     ┌──────────┐
     │         │TypeScript│     │   Unit   │     │ Preview  │
     │         │  Check   │     │  Tests   │     │  Deploy  │
     │         └──────────┘     └──────────┘     └──────────┘
     │                │                │                │
     │                ▼                ▼                ▼
     │         ┌──────────┐     ┌──────────┐     ┌──────────┐
     │         │  Lint    │     │   E2E    │     │Production│
     │         │  Check   │     │  Tests   │     │  Deploy  │
     │         └──────────┘     └──────────┘     └──────────┘

Environment Strategy:
├── Development  → Local + Dev DB
├── Preview      → PR branches → Vercel Preview
├── Staging      → main branch → Staging env
└── Production   → Tagged releases → Production
```

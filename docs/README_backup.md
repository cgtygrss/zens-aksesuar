# Zens Aksesuar

<div align="center">

![Zens Aksesuar](https://via.placeholder.com/600x200/1A1A1A/D4AF37?text=Zens+Aksesuar)

**Parçala, Birleştir, Kendin Ol**

*Premium Modüler Takı E-Ticaret Platformu*

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-Proprietary-red?style=flat-square)](./LICENSE)

</div>

---

## 🌟 Overview

**Zens Aksesuar** is a modern e-commerce platform for modular jewelry. Unlike traditional jewelry stores, customers purchase individual jewelry components (bases and attachable parts) and can combine them to create unique, personalized pieces through our innovative **Jewelry Builder** system.

### Key Differentiator

> Users buy individual jewelry parts instead of finished jewelry. Our visual builder system allows customers to mix and match components while ensuring material and size compatibility.

---

## ✨ Core Features

### 🎨 Jewelry Builder
- Interactive visual jewelry composer
- Real-time compatibility checking
- Canvas-based live preview
- Material & size validation
- Drag-and-drop component selection

### 🛒 E-Commerce
- Full cart & checkout flow
- Guest checkout support
- Order tracking
- Albaraka Sanal POS (3D Secure)
- DHL shipping integration

### 🌐 Internationalization
- Turkish (primary) & English
- Localized URLs
- Currency formatting (TRY, EUR)
- Translated product content

### 📊 Admin Dashboard
- Product & inventory management
- Order processing
- Compatibility rule editor
- Analytics & reporting
- Customer management

---

## 🏗️ Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | Next.js 14 (App Router) | React framework with SSR/SSG |
| **Styling** | Tailwind CSS + Framer Motion | UI styling & animations |
| **Language** | TypeScript | Type safety |
| **API** | tRPC | End-to-end type-safe API |
| **Database** | MongoDB + Mongoose | Data persistence & ODM |
| **Cache** | Upstash Redis | Session, cart, rate limiting |
| **Auth** | NextAuth.js | Authentication |
| **Payments** | Albaraka Sanal POS | Payment processing |
| **Email** | Resend | Transactional emails |
| **Shipping** | DHL API | Shipment & tracking |
| **Storage** | AWS S3 + CloudFront | Media storage & CDN |
| **Hosting** | Vercel | Frontend deployment |
| **Monitoring** | Sentry | Error tracking |

---

## 📁 Project Structure

```
zens-aksesuar/
├── app/                          # Next.js App Router
│   ├── [locale]/                 # Internationalized routes
│   │   ├── layout.tsx
│   │   ├── page.tsx              # Homepage
│   │   ├── urunler/              # Products
│   │   ├── tasarla/              # Jewelry Builder
│   │   ├── sepet/                # Cart
│   │   ├── odeme/                # Checkout
│   │   └── hesabim/              # Account
│   ├── admin/                    # Admin dashboard
│   └── api/                      # API routes
│       └── trpc/                 # tRPC endpoints
│
├── components/
│   ├── ui/                       # Base UI components
│   ├── features/                 # Feature-specific components
│   │   ├── builder/              # Jewelry builder
│   │   ├── cart/                 # Cart components
│   │   ├── checkout/             # Checkout flow
│   │   └── products/             # Product display
│   └── layouts/                  # Layout components
│
├── lib/
│   ├── mongoose.ts               # MongoDB connection & models
│   ├── redis.ts                  # Cache client
│   ├── trpc/                     # tRPC configuration
│   ├── compatibility/            # Compatibility engine
│   └── i18n/                     # Internationalization
│
├── server/
│   ├── routers/                  # tRPC routers
│   │   ├── products.ts
│   │   ├── cart.ts
│   │   ├── orders.ts
│   │   └── builder.ts
│   └── services/                 # Business logic
│
├── models/                       # Mongoose models
│   ├── User.ts
│   ├── Product.ts
│   ├── Order.ts
│   ├── Cart.ts
│   └── index.ts
│
├── messages/                     # Translation files
│   ├── tr/
│   └── en/
│
├── public/
│   ├── images/
│   └── fonts/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── components/
│   └── e2e/
│
└── docs/                         # Documentation
    ├── 01-SYSTEM-ARCHITECTURE.md
    ├── 02-DATABASE-SCHEMA.md
    ├── 03-JEWELRY-BUILDER.md
    ├── 04-UI-UX-DESIGN-SYSTEM.md
    ├── 05-API-DESIGN.md
    ├── 06-SECURITY-IMPLEMENTATION.md
    ├── 07-ECOMMERCE-FEATURES.md
    ├── 08-ADMIN-DASHBOARD.md
    ├── 09-PERFORMANCE-OPTIMIZATION.md
    ├── 10-INFRASTRUCTURE-DEPLOYMENT.md
    ├── 11-INTERNATIONALIZATION.md
    └── 12-TESTING-STRATEGY.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- pnpm 8+
- Docker & Docker Compose
- MongoDB 7+
- Redis 7+

### Installation

```bash
# Clone the repository
git clone git@github.com:zens-aksesuar/zens-aksesuar.git
cd zens-aksesuar

# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env.local

# Start local services (MongoDB, Redis, Mailhog)
docker-compose up -d

# Seed the database
pnpm db:seed

# Start development server
pnpm dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the application.

### Environment Variables

Create a `.env.local` file with the following variables:

```env
# Database
MONGODB_URI="mongodb://localhost:27017/zens"

# Auth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# Redis
UPSTASH_REDIS_URL="http://localhost:6379"

# Payments (Albaraka Sanal POS - use test credentials)
ALBARAKA_MERCHANT_ID="test-..."
ALBARAKA_TERMINAL_ID="test-..."
ALBARAKA_POSNET_ID="test-..."

# Shipping (DHL)
DHL_API_KEY="..."
DHL_API_SECRET="..."
DHL_ACCOUNT_NUMBER="..."

# Email (local mailhog)
SMTP_HOST="localhost"
SMTP_PORT="1025"
RESEND_API_KEY="re_..."

# Storage (local minio or S3)
AWS_ACCESS_KEY_ID="..."
AWS_SECRET_ACCESS_KEY="..."
AWS_BUCKET="zens-assets-dev"
```

---

## 📜 Available Scripts

```bash
# Development
pnpm dev           # Start development server
pnpm build         # Build for production
pnpm start         # Start production server

# Database
pnpm db:seed       # Seed database
pnpm db:studio     # Open MongoDB Compass

# Testing
pnpm test          # Run unit & integration tests
pnpm test:coverage # Run tests with coverage
pnpm e2e           # Run end-to-end tests
pnpm e2e:ui        # Run E2E tests with UI

# Code Quality
pnpm lint          # Run ESLint
pnpm type-check    # Run TypeScript checks
pnpm format        # Format code with Prettier
```

---

## 📚 Documentation

Comprehensive documentation is available in the `/docs` directory:

| Document | Description |
|----------|-------------|
| [System Architecture](./docs/01-SYSTEM-ARCHITECTURE.md) | Overall system design |
| [Database Schema](./docs/02-DATABASE-SCHEMA.md) | MongoDB schema & models |
| [Jewelry Builder](./docs/03-JEWELRY-BUILDER.md) | Builder feature specification |
| [UI/UX Design System](./docs/04-UI-UX-DESIGN-SYSTEM.md) | Brand identity & components |
| [API Design](./docs/05-API-DESIGN.md) | tRPC API specification |
| [Security](./docs/06-SECURITY-IMPLEMENTATION.md) | Security measures |
| [E-Commerce Features](./docs/07-ECOMMERCE-FEATURES.md) | Cart, checkout, orders |
| [Admin Dashboard](./docs/08-ADMIN-DASHBOARD.md) | Admin panel specs |
| [Performance](./docs/09-PERFORMANCE-OPTIMIZATION.md) | Performance targets |
| [Infrastructure](./docs/10-INFRASTRUCTURE-DEPLOYMENT.md) | Deployment guide |
| [Internationalization](./docs/11-INTERNATIONALIZATION.md) | i18n implementation |
| [Testing Strategy](./docs/12-TESTING-STRATEGY.md) | Testing approach |

---

## 🎨 Brand Identity

### Colors

| Color | Hex | Usage |
|-------|-----|-------|
| **Primary Dark** | `#1A1A1A` | Text, headers |
| **Gold Accent** | `#D4AF37` | CTAs, highlights |
| **Cream Background** | `#F5F5F0` | Backgrounds |
| **Warm White** | `#FAFAF8` | Cards, surfaces |

### Typography

- **Headings**: Cormorant Garamond (serif)
- **Body**: Inter (sans-serif)

### Design Principles

1. **Elegance** - Sophisticated, premium aesthetic
2. **Warmth** - Inviting, approachable feel
3. **Trust** - Professional, secure appearance
4. **Simplicity** - Clean, uncluttered layouts

---

## 🔐 Security

- HTTPS everywhere
- NoSQL injection protection (Mongoose validation)
- XSS prevention (React + CSP)
- CSRF tokens
- Rate limiting
- PCI-DSS compliant payment handling
- GDPR/KVKK compliance

See [Security Documentation](./docs/06-SECURITY-IMPLEMENTATION.md) for details.

---

## 🌍 Deployment

### Production Stack

- **Frontend**: Vercel (Frankfurt region)
- **Database**: MongoDB Atlas
- **Cache**: Upstash Redis
- **CDN**: Cloudflare + CloudFront
- **Storage**: AWS S3
- **Payments**: Albaraka Sanal POS
- **Shipping**: DHL API

### CI/CD

Automated deployment via GitHub Actions:
1. Push to `main` → Deploy to production
2. Pull request → Deploy preview environment
3. All branches → Run tests

See [Infrastructure Guide](./docs/10-INFRASTRUCTURE-DEPLOYMENT.md) for details.

---

## 📊 Performance Targets

| Metric | Target |
|--------|--------|
| **LCP** | < 2.5s |
| **FID** | < 100ms |
| **CLS** | < 0.1 |
| **Time to Interactive** | < 3.5s |
| **Lighthouse Score** | > 90 |

---

## 🤝 Contributing

This is a private project. For authorized contributors:

1. Create a feature branch from `develop`
2. Make changes following coding standards
3. Write/update tests
4. Submit PR with description
5. Await code review

---

## 📄 License

Proprietary - All Rights Reserved

Copyright © 2024 Zens Aksesuar

---

## 📞 Contact

- **Website**: [zensaksesuar.com](https://zensaksesuar.com)
- **Email**: info@zensaksesuar.com
- **Support**: destek@zensaksesuar.com

---

<div align="center">

**Built with ❤️ for jewelry lovers**

*Zens Aksesuar - Premium Modular Jewelry*

</div>

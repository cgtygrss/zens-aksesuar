# Zens Aksesuar - Security Implementation

## 🛡️ Security Overview

Security is a top priority for Zens Aksesuar. This document outlines the comprehensive security strategy covering all layers of the application.

---

## 🔐 Security Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              SECURITY LAYERS                                         │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────┐
│  LAYER 1: EDGE SECURITY (Cloudflare)                                                │
│  ├── DDoS Protection (L3/L4/L7)                                                     │
│  ├── Web Application Firewall (WAF)                                                 │
│  ├── Rate Limiting (per IP)                                                         │
│  ├── Bot Management                                                                 │
│  ├── SSL/TLS 1.3 Termination                                                        │
│  └── Geo-blocking (if needed)                                                       │
└─────────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  LAYER 2: APPLICATION SECURITY (Next.js Middleware)                                 │
│  ├── Security Headers (CSP, HSTS, X-Frame-Options, etc.)                           │
│  ├── CSRF Protection                                                                │
│  ├── Request Size Limits                                                            │
│  ├── Route-based Rate Limiting                                                      │
│  └── IP Blacklisting                                                                │
└─────────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  LAYER 3: API SECURITY (tRPC)                                                       │
│  ├── Input Validation (Zod)                                                         │
│  ├── Authentication (Auth.js)                                                       │
│  ├── Authorization (RBAC)                                                           │
│  ├── Query Complexity Limits                                                        │
│  └── Audit Logging                                                                  │
└─────────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  LAYER 4: DATA SECURITY                                                              │
│  ├── Encrypted Connections (TLS)                                                    │
│  ├── Password Hashing (Argon2)                                                      │
│  ├── Sensitive Data Encryption                                                      │
│  ├── PII Handling (KVKK/GDPR)                                                       │
│  └── Backup Encryption                                                              │
└─────────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  LAYER 5: PAYMENT SECURITY (PCI-DSS)                                                │
│  ├── No Card Data Storage                                                           │
│  ├── Albaraka Sanal POS 3D Secure                                                   │
│  ├── 3D Secure Authentication                                                       │
│  ├── Hash-based Signature Verification                                              │
│  └── Webhook Signature Verification                                                 │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔒 Security Headers

### Next.js Configuration

```typescript
// next.config.js

const securityHeaders = [
  // Prevent XSS attacks
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block',
  },
  // Prevent clickjacking
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN',
  },
  // Prevent MIME type sniffing
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  // Control referrer information
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  // Permissions Policy
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(self)',
  },
  // HSTS - Enforce HTTPS
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
];

module.exports = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
};
```

### Content Security Policy

```typescript
// middleware.ts

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  
  // Generate nonce for inline scripts
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');

  // Content Security Policy
  const csp = [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://www.googletagmanager.com`,
    `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`,
    `img-src 'self' data: blob: https://*.cloudfront.net https://images.unsplash.com`,
    `font-src 'self' https://fonts.gstatic.com`,
    `connect-src 'self' https://sanalpos.albaraka.com.tr https://www.google-analytics.com`,
    `frame-src 'self' https://sanalpos.albaraka.com.tr`,
    `frame-ancestors 'self'`,
    `form-action 'self' https://sanalpos.albaraka.com.tr`,
    `base-uri 'self'`,
    `upgrade-insecure-requests`,
  ].join('; ');

  response.headers.set('Content-Security-Policy', csp);
  response.headers.set('x-nonce', nonce);

  return response;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
```

---

## 🔑 Authentication

### Auth.js Configuration

```typescript
// lib/auth.ts

import NextAuth from 'next-auth';
import { MongoDBAdapter } from '@auth/mongodb-adapter';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { verify } from '@node-rs/argon2';
import clientPromise from '@/lib/mongodb';
import { User } from '@/models';

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: MongoDBAdapter(clientPromise),
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/auth/login',
    error: '/auth/error',
    verifyRequest: '/auth/verify',
  },
  providers: [
    // Email/Password
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Invalid credentials');
        }

        const user = await User.findOne({ 
          email: credentials.email.toLowerCase() 
        });

        if (!user?.passwordHash) {
          throw new Error('Invalid credentials');
        }

        const isValid = await verify(user.passwordHash, credentials.password);
        if (!isValid) {
          // Log failed attempt
          await logFailedLogin(credentials.email);
          throw new Error('Invalid credentials');
        }

        // Check if account is locked
        if (await isAccountLocked(user.email)) {
          throw new Error('Account temporarily locked. Please try again later.');
        }

        // Update last login
        await User.findByIdAndUpdate(user._id, { 
          lastLoginAt: new Date() 
        });

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
    // Google OAuth
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      
      // Handle session update
      if (trigger === 'update' && session) {
        token.name = session.name;
      }
      
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
  events: {
    async signIn({ user, isNewUser }) {
      if (isNewUser) {
        // Log new user registration
        await auditLog({
          action: 'USER_REGISTERED',
          userId: user.id,
          metadata: { provider: 'oauth' },
        });
      }
    },
    async signOut({ token }) {
      // Log sign out
      await auditLog({
        action: 'USER_SIGNED_OUT',
        userId: token?.id as string,
      });
    },
  },
});
```

### Password Security

```typescript
// lib/password.ts

import { hash, verify } from '@node-rs/argon2';

// Argon2 configuration (OWASP recommended)
const ARGON2_OPTIONS = {
  memoryCost: 19456,  // 19 MiB
  timeCost: 2,        // 2 iterations
  parallelism: 1,     // 1 thread
};

export async function hashPassword(password: string): Promise<string> {
  return hash(password, ARGON2_OPTIONS);
}

export async function verifyPassword(
  hash: string,
  password: string
): Promise<boolean> {
  return verify(hash, password, ARGON2_OPTIONS);
}

// Password strength validation
export function validatePasswordStrength(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  // Check against common passwords
  const commonPasswords = ['password', '123456', 'qwerty', 'admin'];
  if (commonPasswords.some((p) => password.toLowerCase().includes(p))) {
    errors.push('Password is too common');
  }

  return { isValid: errors.length === 0, errors };
}
```

### Account Lockout

```typescript
// lib/security/account-lockout.ts

import { redis } from '@/lib/redis';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60; // 15 minutes in seconds
const ATTEMPT_WINDOW = 10 * 60; // 10 minutes

export async function logFailedLogin(email: string): Promise<void> {
  const key = `failed_login:${email.toLowerCase()}`;
  
  await redis.incr(key);
  await redis.expire(key, ATTEMPT_WINDOW);
}

export async function isAccountLocked(email: string): Promise<boolean> {
  const key = `failed_login:${email.toLowerCase()}`;
  const attempts = await redis.get(key);
  
  if (attempts && parseInt(attempts) >= MAX_FAILED_ATTEMPTS) {
    // Set lockout
    await redis.setex(`lockout:${email.toLowerCase()}`, LOCKOUT_DURATION, '1');
    return true;
  }
  
  // Check existing lockout
  const locked = await redis.get(`lockout:${email.toLowerCase()}`);
  return locked === '1';
}

export async function clearFailedAttempts(email: string): Promise<void> {
  await redis.del(`failed_login:${email.toLowerCase()}`);
  await redis.del(`lockout:${email.toLowerCase()}`);
}
```

---

## 🛡️ Input Validation

### Zod Schemas

```typescript
// lib/validations/index.ts

import { z } from 'zod';

// Sanitize string input
const sanitizedString = z.string().transform((val) => {
  // Remove potentially dangerous characters
  return val
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/[\x00-\x1F\x7F]/g, '') // Remove control characters
    .trim();
});

// Email validation
export const emailSchema = z
  .string()
  .email('Invalid email address')
  .transform((val) => val.toLowerCase().trim());

// Phone validation (Turkish format)
export const phoneSchema = z
  .string()
  .regex(/^(\+90|0)?[5][0-9]{9}$/, 'Invalid phone number')
  .transform((val) => {
    // Normalize to +90 format
    const cleaned = val.replace(/\D/g, '');
    if (cleaned.startsWith('90')) return `+${cleaned}`;
    if (cleaned.startsWith('0')) return `+90${cleaned.slice(1)}`;
    return `+90${cleaned}`;
  });

// Monetary amount
export const moneySchema = z
  .number()
  .positive('Amount must be positive')
  .multipleOf(0.01, 'Invalid amount')
  .max(1000000, 'Amount too large');

// URL validation
export const urlSchema = z
  .string()
  .url()
  .refine(
    (url) => url.startsWith('https://'),
    'URL must use HTTPS'
  );

// ID validation (CUID)
export const idSchema = z
  .string()
  .regex(/^c[a-z0-9]{24}$/, 'Invalid ID format');

// Pagination
export const paginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
});

// Address validation
export const addressSchema = z.object({
  fullName: sanitizedString.min(2).max(100),
  phone: phoneSchema,
  line1: sanitizedString.min(5).max(200),
  line2: sanitizedString.max(200).optional(),
  city: sanitizedString.min(2).max(50),
  district: sanitizedString.min(2).max(50),
  postalCode: z.string().regex(/^\d{5}$/, 'Invalid postal code'),
  country: z.literal('TR').default('TR'),
});

// Product creation (admin)
export const createProductSchema = z.object({
  sku: z.string().min(3).max(50).regex(/^[A-Z0-9-]+$/),
  slug: z.string().min(3).max(100).regex(/^[a-z0-9-]+$/),
  nameEn: sanitizedString.min(2).max(200),
  nameTr: sanitizedString.min(2).max(200),
  descEn: sanitizedString.max(5000).optional(),
  descTr: sanitizedString.max(5000).optional(),
  basePriceTRY: moneySchema,
  categoryId: idSchema,
  slotType: z.enum(['CHAIN', 'PENDANT', 'CHARM', 'CLASP', 'CONNECTOR', 'BEAD', 'SPACER', 'EXTENSION', 'NONE']),
  tags: z.array(z.string().max(50)).max(20).optional(),
});
```

### NoSQL Injection Prevention

```typescript
// Mongoose automatically sanitizes queries when using proper methods
// NEVER pass unsanitized user input to query operators

// ❌ WRONG - NoSQL Injection vulnerable
const products = await Product.find({
  $where: `this.name === '${userInput}'`
});

// ❌ WRONG - Can be exploited with object injection
const products = await Product.find(JSON.parse(userInput));

// ✅ CORRECT - Use Mongoose methods with validated input
const products = await Product.find({ name: userInput });

// ✅ BEST - Validate and sanitize input first
import { z } from 'zod';
const validatedInput = z.string().max(200).parse(userInput);
const products = await Product.find({ name: validatedInput });
```

### XSS Prevention

```typescript
// lib/security/sanitize.ts

import DOMPurify from 'isomorphic-dompurify';

// For user-generated content that may contain HTML (like reviews)
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
    ALLOWED_ATTR: [],
  });
}

// For plain text (most inputs)
export function sanitizeText(text: string): string {
  return text
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

// React automatically escapes JSX, but be careful with:
// - dangerouslySetInnerHTML (avoid if possible)
// - href attributes (validate URLs)
// - onClick with user data (never)
```

---

## 🚦 Rate Limiting

### Upstash Rate Limiter

```typescript
// lib/security/rate-limit.ts

import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_URL!,
  token: process.env.UPSTASH_REDIS_TOKEN!,
});

// Different rate limiters for different endpoints
export const rateLimiters = {
  // General API: 100 requests per minute
  api: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(100, '1 m'),
    analytics: true,
  }),
  
  // Auth endpoints: 5 attempts per 15 minutes
  auth: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '15 m'),
    analytics: true,
  }),
  
  // Checkout: 10 attempts per hour
  checkout: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1 h'),
    analytics: true,
  }),
  
  // Search: 30 requests per minute
  search: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1 m'),
    analytics: true,
  }),
  
  // Admin: 200 requests per minute
  admin: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(200, '1 m'),
    analytics: true,
  }),
};

// Middleware helper
export async function checkRateLimit(
  limiter: keyof typeof rateLimiters,
  identifier: string
): Promise<{ success: boolean; remaining: number; reset: number }> {
  const { success, remaining, reset } = await rateLimiters[limiter].limit(
    identifier
  );
  
  return { success, remaining, reset };
}
```

### tRPC Rate Limit Middleware

```typescript
// packages/api/src/middleware/rate-limit.ts

import { TRPCError } from '@trpc/server';
import { middleware } from '../trpc';
import { checkRateLimit } from '@/lib/security/rate-limit';

export const rateLimitMiddleware = (limiter: 'api' | 'auth' | 'checkout' | 'search' | 'admin') =>
  middleware(async ({ ctx, next }) => {
    // Use user ID if authenticated, otherwise IP
    const identifier = ctx.session?.user?.id || ctx.ip || 'anonymous';
    
    const result = await checkRateLimit(limiter, identifier);
    
    if (!result.success) {
      throw new TRPCError({
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many requests. Please try again later.',
      });
    }
    
    return next();
  });

// Usage in router
export const authRouter = createTRPCRouter({
  login: publicProcedure
    .use(rateLimitMiddleware('auth'))
    .input(loginSchema)
    .mutation(async ({ input }) => {
      // ... login logic
    }),
});
```

---

## 💳 Payment Security (PCI-DSS)

### Albaraka Sanal POS Integration

```typescript
// services/payment/albaraka.ts

import crypto from 'crypto';

interface AlbarakaConfig {
  merchantId: string;
  terminalId: string;
  storeKey: string;
  posUrl: string;
}

const config: AlbarakaConfig = {
  merchantId: process.env.ALBARAKA_MERCHANT_ID!,
  terminalId: process.env.ALBARAKA_TERMINAL_ID!,
  storeKey: process.env.ALBARAKA_STORE_KEY!,
  posUrl: process.env.ALBARAKA_POS_URL!, // Production or test URL
};

// Generate hash for 3D Secure request
function generateHash(params: {
  orderId: string;
  amount: string;
  currency: string;
  okUrl: string;
  failUrl: string;
}): string {
  const hashStr = [
    config.merchantId,
    params.orderId,
    params.amount,
    params.okUrl,
    params.failUrl,
    'Auth', // Transaction type
    '', // Installment (empty for single payment)
    config.storeKey,
  ].join('');
  
  return crypto
    .createHash('sha512')
    .update(hashStr)
    .digest('base64');
}

export const albarakaService = {
  async create3DSecureForm(params: {
    orderId: string;
    orderNumber: string;
    amount: number;
    cardHolderName: string;
    buyer: {
      email: string;
      phone: string;
    };
  }) {
    const amountStr = params.amount.toFixed(2).replace('.', '');
    const currency = '949'; // TRY
    const okUrl = `${process.env.NEXT_PUBLIC_URL}/api/payment/albaraka/callback`;
    const failUrl = `${process.env.NEXT_PUBLIC_URL}/api/payment/albaraka/callback`;
    
    const hash = generateHash({
      orderId: params.orderId,
      amount: amountStr,
      currency,
      okUrl,
      failUrl,
    });
    
    // Return form data for 3D Secure redirect
    return {
      actionUrl: config.posUrl,
      formFields: {
        MerchantId: config.merchantId,
        TerminalId: config.terminalId,
        OrderId: params.orderId,
        Amount: amountStr,
        Currency: currency,
        TransactionType: 'Auth',
        OkUrl: okUrl,
        FailUrl: failUrl,
        Hash: hash,
        Lang: 'TR',
        Email: params.buyer.email,
        // Card data is entered on Albaraka's secure page
      },
    };
  },

  async verify3DSecureCallback(params: {
    mdStatus: string;
    orderId: string;
    response: string;
    hash: string;
    transactionAmount: string;
  }): Promise<{
    success: boolean;
    orderId: string;
    transactionId?: string;
    errorMessage?: string;
  }> {
    // Verify callback hash
    const expectedHash = crypto
      .createHash('sha512')
      .update([
        config.merchantId,
        params.orderId,
        params.transactionAmount,
        config.storeKey,
      ].join(''))
      .digest('base64');
    
    if (!crypto.timingSafeEqual(
      Buffer.from(params.hash),
      Buffer.from(expectedHash)
    )) {
      return {
        success: false,
        orderId: params.orderId,
        errorMessage: 'Invalid hash signature',
      };
    }
    
    // Check 3D Secure status
    // mdStatus: 1 = Full 3D Auth, 2 = Card not enrolled, 3 = Bank error
    if (params.mdStatus !== '1') {
      return {
        success: false,
        orderId: params.orderId,
        errorMessage: '3D Secure authentication failed',
      };
    }
    
    return {
      success: true,
      orderId: params.orderId,
      transactionId: params.response,
    };
  },
};
```

### Webhook Signature Verification

```typescript
// app/api/payment/albaraka/callback/route.ts

import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { albarakaService } from '@/services/payment/albaraka';

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  
  const callbackData = {
    mdStatus: formData.get('mdStatus') as string,
    orderId: formData.get('OrderId') as string,
    response: formData.get('Response') as string,
    hash: formData.get('Hash') as string,
    transactionAmount: formData.get('Amount') as string,
  };
  
  // Verify callback and process payment
  const result = await albarakaService.verify3DSecureCallback(callbackData);
  
  if (result.success) {
    // Update order status to PAID
    await Order.findOneAndUpdate(
      { orderNumber: result.orderId },
      { 
        paymentStatus: 'CAPTURED',
        transactionId: result.transactionId,
      }
    );
    
    // Redirect to success page
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_URL}/checkout/success?order=${result.orderId}`
    );
  }
  
  // Redirect to failure page
  return NextResponse.redirect(
    `${process.env.NEXT_PUBLIC_URL}/checkout/failed?error=${result.errorMessage}`
  );
}
```

---

## 📝 Audit Logging

```typescript
// lib/security/audit.ts

import { AuditLog } from '@/models';

interface AuditLogParams {
  action: string;
  userId?: string;
  entity?: string;
  entityId?: string;
  oldValue?: object;
  newValue?: object;
  ipAddress?: string;
  userAgent?: string;
}

export async function auditLog(params: AuditLogParams): Promise<void> {
  await AuditLog.create({
    action: params.action,
    userId: params.userId,
    entity: params.entity,
    entityId: params.entityId,
    oldValue: params.oldValue,
    newValue: params.newValue,
    ipAddress: params.ipAddress,
    userAgent: params.userAgent,
  });
}

// Common audit events
export const AuditActions = {
  // Auth
  USER_REGISTERED: 'USER_REGISTERED',
  USER_LOGGED_IN: 'USER_LOGGED_IN',
  USER_LOGGED_OUT: 'USER_LOGGED_OUT',
  PASSWORD_CHANGED: 'PASSWORD_CHANGED',
  PASSWORD_RESET_REQUESTED: 'PASSWORD_RESET_REQUESTED',
  
  // Orders
  ORDER_CREATED: 'ORDER_CREATED',
  ORDER_PAID: 'ORDER_PAID',
  ORDER_SHIPPED: 'ORDER_SHIPPED',
  ORDER_CANCELLED: 'ORDER_CANCELLED',
  ORDER_REFUNDED: 'ORDER_REFUNDED',
  
  // Admin
  PRODUCT_CREATED: 'PRODUCT_CREATED',
  PRODUCT_UPDATED: 'PRODUCT_UPDATED',
  PRODUCT_DELETED: 'PRODUCT_DELETED',
  USER_ROLE_CHANGED: 'USER_ROLE_CHANGED',
  SETTINGS_CHANGED: 'SETTINGS_CHANGED',
  
  // Security
  SUSPICIOUS_ACTIVITY: 'SUSPICIOUS_ACTIVITY',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  UNAUTHORIZED_ACCESS: 'UNAUTHORIZED_ACCESS',
} as const;
```

---

## 🔐 Authorization (RBAC)

```typescript
// lib/security/authorization.ts

import { TRPCError } from '@trpc/server';
import { middleware } from '../trpc';

// Role hierarchy
export const Roles = {
  CUSTOMER: 'CUSTOMER',
  ADMIN: 'ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
} as const;

type Role = keyof typeof Roles;

// Permission matrix
const permissions: Record<string, Role[]> = {
  // Admin routes
  'admin.dashboard': ['ADMIN', 'SUPER_ADMIN'],
  'admin.products.read': ['ADMIN', 'SUPER_ADMIN'],
  'admin.products.write': ['ADMIN', 'SUPER_ADMIN'],
  'admin.orders.read': ['ADMIN', 'SUPER_ADMIN'],
  'admin.orders.write': ['ADMIN', 'SUPER_ADMIN'],
  'admin.users.read': ['ADMIN', 'SUPER_ADMIN'],
  'admin.users.write': ['SUPER_ADMIN'],
  'admin.settings': ['SUPER_ADMIN'],
  'admin.audit-logs': ['SUPER_ADMIN'],
};

export function hasPermission(userRole: Role, permission: string): boolean {
  const allowedRoles = permissions[permission];
  if (!allowedRoles) return false;
  return allowedRoles.includes(userRole);
}

// tRPC middleware for authorization
export const requireRole = (...roles: Role[]) =>
  middleware(async ({ ctx, next }) => {
    if (!ctx.session?.user) {
      throw new TRPCError({ code: 'UNAUTHORIZED' });
    }

    const userRole = ctx.session.user.role as Role;
    if (!roles.includes(userRole)) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Insufficient permissions',
      });
    }

    return next();
  });

export const requirePermission = (permission: string) =>
  middleware(async ({ ctx, next }) => {
    if (!ctx.session?.user) {
      throw new TRPCError({ code: 'UNAUTHORIZED' });
    }

    const userRole = ctx.session.user.role as Role;
    if (!hasPermission(userRole, permission)) {
      // Log unauthorized access attempt
      await auditLog({
        action: AuditActions.UNAUTHORIZED_ACCESS,
        userId: ctx.session.user.id,
        metadata: { attemptedPermission: permission },
      });
      
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Insufficient permissions',
      });
    }

    return next();
  });
```

---

## 🔒 Environment Variables

```bash
# .env.example

# Database
MONGODB_URI="mongodb+srv://user:password@cluster.mongodb.net/zens?retryWrites=true&w=majority"

# Redis
UPSTASH_REDIS_URL="https://xxx.upstash.io"
UPSTASH_REDIS_TOKEN="xxx"

# Auth
NEXTAUTH_URL="https://zensaksesuar.com"
NEXTAUTH_SECRET="generate-a-strong-secret-min-32-chars"

# OAuth
GOOGLE_CLIENT_ID="xxx"
GOOGLE_CLIENT_SECRET="xxx"

# Payment - Albaraka Sanal POS
ALBARAKA_MERCHANT_ID="xxx"
ALBARAKA_TERMINAL_ID="xxx"
ALBARAKA_STORE_KEY="xxx"
ALBARAKA_POS_URL="https://sanalpos.albaraka.com.tr"

# Shipping - DHL
DHL_API_KEY="xxx"
DHL_API_SECRET="xxx"
DHL_ACCOUNT_NUMBER="xxx"
DHL_API_URL="https://api-eu.dhl.com"

# Storage
AWS_ACCESS_KEY_ID="xxx"
AWS_SECRET_ACCESS_KEY="xxx"
AWS_REGION="eu-central-1"
AWS_BUCKET="zens-assets"

# Email
RESEND_API_KEY="xxx"

# Monitoring
SENTRY_DSN="xxx"
```

### Secrets Management

- **Never commit** `.env` files to version control
- Use **environment-specific** secrets (dev, staging, prod)
- Rotate secrets periodically
- Use Vercel/Railway's built-in secret management
- Consider HashiCorp Vault for enterprise deployments

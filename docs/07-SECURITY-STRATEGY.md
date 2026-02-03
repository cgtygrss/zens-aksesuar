# Security Strategy

## 🔐 Security Overview

Security is **non-negotiable** for Zens. Users trust us with their personal information and payment details. This document outlines a comprehensive, multi-layered security strategy following industry best practices.

---

## 🛡️ Security Layers

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           SECURITY ARCHITECTURE                              │
└─────────────────────────────────────────────────────────────────────────────┘

Layer 1: EDGE PROTECTION (Cloudflare)
┌─────────────────────────────────────────────────────────────────────────────┐
│  • DDoS Mitigation (L3/L4/L7)     • Bot Protection (Managed Challenge)     │
│  • WAF Rules (OWASP Top 10)       • Rate Limiting (Global + Per-Route)     │
│  • SSL/TLS 1.3 Termination        • Geo-blocking (Optional)                │
│  • IP Reputation Filtering         • Browser Integrity Check               │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
Layer 2: APPLICATION SECURITY (Next.js Middleware)
┌─────────────────────────────────────────────────────────────────────────────┐
│  • CSRF Protection                 • XSS Prevention (CSP Headers)          │
│  • Input Validation (Zod)          • Output Encoding (React Default)       │
│  • Secure Headers (Helmet)         • Session Management                    │
│  • Rate Limiting (Per-User)        • Request Size Limits                   │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
Layer 3: AUTHENTICATION & AUTHORIZATION
┌─────────────────────────────────────────────────────────────────────────────┐
│  • Auth.js (NextAuth)              • JWT with Short Expiry (15 min)        │
│  • Secure HTTP-Only Cookies        • Refresh Token Rotation                │
│  • Role-Based Access Control       • Resource Ownership Validation         │
│  • Password Hashing (bcrypt)       • Account Lockout (5 attempts)          │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
Layer 4: DATA SECURITY
┌─────────────────────────────────────────────────────────────────────────────┐
│  • Encryption at Rest (MongoDB)    • Encryption in Transit (TLS)           │
│  • PII Data Minimization           • Audit Logging                         │
│  • Secure Key Management           • Regular Backups (Encrypted)           │
│  • Data Retention Policies         • GDPR/KVKK Compliance                  │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
Layer 5: PAYMENT SECURITY
┌─────────────────────────────────────────────────────────────────────────────┐
│  • PCI-DSS Compliance (Albaraka)   • Never Store Card Data                 │
│  • 3D Secure Authentication        • Tokenization                          │
│  • Fraud Detection                 • Secure Payment Page                   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🌐 Cloudflare Configuration

### WAF Rules

```javascript
// Custom WAF Rules for Zens

// Rule 1: Block SQL Injection attempts
{
  "expression": "(http.request.uri.query contains \"union\" and http.request.uri.query contains \"select\") or (http.request.body.raw contains \"union\" and http.request.body.raw contains \"select\")",
  "action": "block",
  "description": "Block SQL injection attempts"
}

// Rule 2: Block XSS attempts
{
  "expression": "http.request.uri.query contains \"<script\" or http.request.body.raw contains \"<script\" or http.request.uri.query contains \"javascript:\"",
  "action": "block",
  "description": "Block XSS attempts"
}

// Rule 3: Rate limit login attempts
{
  "expression": "http.request.uri.path eq \"/api/auth/signin\" and http.request.method eq \"POST\"",
  "action": "rate_limit",
  "ratelimit": {
    "requests_per_period": 5,
    "period": 60,
    "mitigation_timeout": 600
  },
  "description": "Rate limit login attempts"
}

// Rule 4: Protect admin routes
{
  "expression": "http.request.uri.path contains \"/admin\" and not ip.src in {ADMIN_IP_LIST}",
  "action": "managed_challenge",
  "description": "Challenge admin access"
}

// Rule 5: Block bad bots
{
  "expression": "cf.client.bot and not cf.bot_management.verified_bot",
  "action": "managed_challenge",
  "description": "Challenge unverified bots"
}
```

### Rate Limiting Rules

| Endpoint | Requests/Period | Period | Action |
|----------|-----------------|--------|--------|
| `/api/auth/signin` | 5 | 1 min | Block 10 min |
| `/api/auth/register` | 3 | 1 min | Block 10 min |
| `/api/auth/forgot-password` | 3 | 5 min | Block 30 min |
| `/api/checkout/*` | 10 | 1 min | Block 5 min |
| `/api/builder/*` | 60 | 1 min | Slow down |
| General API | 100 | 1 min | Challenge |

---

## 🔒 Application Security Headers

```typescript
// apps/web/middleware.ts

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  
  // Security Headers
  const headers = response.headers;
  
  // Content Security Policy
  headers.set('Content-Security-Policy', `
    default-src 'self';
    script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://cdn.iyzipay.com;
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    font-src 'self' https://fonts.gstatic.com;
    img-src 'self' data: blob: https://*.cloudfront.net https://*.amazonaws.com;
    connect-src 'self' https://api.iyzipay.com https://*.sentry.io wss://;
    frame-src 'self' https://www.iyzipay.com https://sandbox-merchant.iyzipay.com;
    frame-ancestors 'none';
    base-uri 'self';
    form-action 'self';
    upgrade-insecure-requests;
  `.replace(/\s+/g, ' ').trim());
  
  // Prevent clickjacking
  headers.set('X-Frame-Options', 'DENY');
  
  // Prevent MIME type sniffing
  headers.set('X-Content-Type-Options', 'nosniff');
  
  // Referrer Policy
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Permissions Policy
  headers.set('Permissions-Policy', 
    'camera=(), microphone=(), geolocation=(), payment=(self)'
  );
  
  // HSTS (Strict Transport Security)
  headers.set('Strict-Transport-Security', 
    'max-age=31536000; includeSubDomains; preload'
  );
  
  // XSS Protection (legacy browsers)
  headers.set('X-XSS-Protection', '1; mode=block');
  
  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
```

---

## 🔑 Authentication Security

### Password Requirements

```typescript
// packages/api/src/lib/validation/password.ts

import { z } from 'zod';

export const passwordSchema = z
  .string()
  .min(8, 'Şifre en az 8 karakter olmalıdır')
  .max(128, 'Şifre en fazla 128 karakter olabilir')
  .regex(/[A-Z]/, 'En az bir büyük harf içermelidir')
  .regex(/[a-z]/, 'En az bir küçük harf içermelidir')
  .regex(/[0-9]/, 'En az bir rakam içermelidir')
  .regex(/[^A-Za-z0-9]/, 'En az bir özel karakter içermelidir')
  .refine(
    (password) => !commonPasswords.includes(password.toLowerCase()),
    'Bu şifre çok yaygın, lütfen daha güçlü bir şifre seçin'
  );

// Common passwords to block
const commonPasswords = [
  'password', 'password1', '123456', '12345678', 
  'qwerty', 'letmein', 'welcome', 'monkey', 'dragon',
  // Add Turkish common passwords
  'sifre123', 'turkiye', 'fenerbahce', 'galatasaray',
];
```

### Password Hashing

```typescript
// packages/api/src/lib/auth/password.ts

import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12; // High cost factor for security

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(
  password: string, 
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

### Session Management

```typescript
// packages/api/src/lib/auth/session.ts

import { SignJWT, jwtVerify } from 'jose';

const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';

interface TokenPayload {
  userId: string;
  role: string;
  sessionId: string;
}

export async function createTokens(payload: TokenPayload) {
  const secret = new TextEncoder().encode(process.env.JWT_SECRET);
  
  const accessToken = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(ACCESS_TOKEN_EXPIRY)
    .setSubject(payload.userId)
    .sign(secret);
    
  const refreshToken = await new SignJWT({ 
    sessionId: payload.sessionId 
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(REFRESH_TOKEN_EXPIRY)
    .setSubject(payload.userId)
    .sign(secret);
    
  return { accessToken, refreshToken };
}

export async function verifyToken(token: string): Promise<TokenPayload | null> {
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as TokenPayload;
  } catch {
    return null;
  }
}
```

### Account Lockout

```typescript
// packages/api/src/lib/auth/lockout.ts

import { redis } from '@/lib/redis';

const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60; // 15 minutes
const ATTEMPT_WINDOW = 5 * 60; // 5 minutes

export async function checkAccountLockout(email: string): Promise<{
  locked: boolean;
  attemptsRemaining?: number;
  lockoutEndsAt?: Date;
}> {
  const lockoutKey = `lockout:${email}`;
  const attemptsKey = `attempts:${email}`;
  
  // Check if locked
  const lockoutEnd = await redis.get(lockoutKey);
  if (lockoutEnd) {
    return {
      locked: true,
      lockoutEndsAt: new Date(parseInt(lockoutEnd)),
    };
  }
  
  // Get current attempts
  const attempts = parseInt(await redis.get(attemptsKey) || '0');
  
  return {
    locked: false,
    attemptsRemaining: MAX_ATTEMPTS - attempts,
  };
}

export async function recordFailedAttempt(email: string): Promise<boolean> {
  const attemptsKey = `attempts:${email}`;
  const lockoutKey = `lockout:${email}`;
  
  // Increment attempts
  const attempts = await redis.incr(attemptsKey);
  
  // Set expiry on first attempt
  if (attempts === 1) {
    await redis.expire(attemptsKey, ATTEMPT_WINDOW);
  }
  
  // Lock account if max attempts reached
  if (attempts >= MAX_ATTEMPTS) {
    const lockoutEnd = Date.now() + (LOCKOUT_DURATION * 1000);
    await redis.set(lockoutKey, lockoutEnd.toString(), 'EX', LOCKOUT_DURATION);
    await redis.del(attemptsKey);
    return true; // Account locked
  }
  
  return false;
}

export async function clearFailedAttempts(email: string): Promise<void> {
  await redis.del(`attempts:${email}`);
}
```

---

## 🛡️ CSRF Protection

```typescript
// packages/api/src/lib/security/csrf.ts

import { randomBytes } from 'crypto';

const CSRF_TOKEN_LENGTH = 32;
const CSRF_COOKIE_NAME = '__csrf';
const CSRF_HEADER_NAME = 'x-csrf-token';

export function generateCSRFToken(): string {
  return randomBytes(CSRF_TOKEN_LENGTH).toString('hex');
}

export function validateCSRFToken(
  cookieToken: string | undefined,
  headerToken: string | undefined
): boolean {
  if (!cookieToken || !headerToken) {
    return false;
  }
  
  // Timing-safe comparison
  if (cookieToken.length !== headerToken.length) {
    return false;
  }
  
  let result = 0;
  for (let i = 0; i < cookieToken.length; i++) {
    result |= cookieToken.charCodeAt(i) ^ headerToken.charCodeAt(i);
  }
  
  return result === 0;
}

// Middleware
export function csrfMiddleware(request: Request): Response | null {
  // Skip for GET, HEAD, OPTIONS
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
    return null;
  }
  
  const cookieToken = getCookie(request, CSRF_COOKIE_NAME);
  const headerToken = request.headers.get(CSRF_HEADER_NAME);
  
  if (!validateCSRFToken(cookieToken, headerToken)) {
    return new Response('CSRF token mismatch', { status: 403 });
  }
  
  return null;
}
```

---

## 📝 Input Validation

```typescript
// packages/api/src/lib/validation/schemas.ts

import { z } from 'zod';

// Sanitize string input
const sanitizedString = z.string().transform((val) => {
  // Remove potentially dangerous characters
  return val
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .trim();
});

// User registration schema
export const registerSchema = z.object({
  email: z.string()
    .email('Geçerli bir e-posta adresi girin')
    .max(255)
    .toLowerCase()
    .transform(val => val.trim()),
  
  password: passwordSchema,
  
  firstName: sanitizedString
    .min(2, 'Ad en az 2 karakter olmalıdır')
    .max(50, 'Ad en fazla 50 karakter olabilir'),
  
  lastName: sanitizedString
    .min(2, 'Soyad en az 2 karakter olmalıdır')
    .max(50, 'Soyad en fazla 50 karakter olabilir'),
  
  phone: z.string()
    .regex(/^\+90[0-9]{10}$/, 'Geçerli bir telefon numarası girin')
    .optional(),
});

// Address schema
export const addressSchema = z.object({
  title: sanitizedString.min(1).max(50),
  firstName: sanitizedString.min(2).max(50),
  lastName: sanitizedString.min(2).max(50),
  phone: z.string().regex(/^\+90[0-9]{10}$/),
  street: sanitizedString.min(5).max(200),
  apartment: sanitizedString.max(50).optional(),
  district: sanitizedString.min(2).max(50),
  city: sanitizedString.min(2).max(50),
  postalCode: z.string().regex(/^[0-9]{5}$/),
  country: z.literal('TR'),
});

// Product ID validation (prevent injection)
export const productIdSchema = z.string()
  .regex(/^[a-z0-9]{20,30}$/, 'Geçersiz ürün ID');

// Order search (prevent SQL injection in search queries)
export const searchQuerySchema = z.string()
  .max(100)
  .transform(val => val.replace(/[%_]/g, '\\$&')); // Escape SQL wildcards
```

---

## 💳 Payment Security (PCI-DSS)

### Payment Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          SECURE PAYMENT FLOW                                 │
└─────────────────────────────────────────────────────────────────────────────┘

1. User fills checkout form (address, etc.) - OUR SERVERS
2. Redirect to payment step
3. Albaraka payment page loads - ALBARAKA SERVERS (PCI-DSS Compliant)
4. User enters card details ON ALBARAKA PAGE
5. 3D Secure authentication (mandatory)
6. Albaraka processes payment
7. Albaraka returns callback with payment result
8. Order confirmed

┌──────────────────┐         ┌──────────────────┐         ┌──────────────────┐
│   ZENS WEBSITE   │         │ ALBARAKA PAYMENT │         │ ALBARAKA SERVERS │
│                  │         │    PAGE          │         │  (PCI-DSS L1)    │
│  • Order info    │ ──────▶ │  • Card form     │ ──────▶ │  • Card storage  │
│  • User info     │         │  • 3D Secure     │         │  • Processing    │
│  • NO CARD DATA  │ ◀────── │  • Hash return   │ ◀────── │  • Fraud check   │
└──────────────────┘         └──────────────────┘         └──────────────────┘

                    ⚠️ CARD DATA NEVER TOUCHES OUR SERVERS ⚠️
```

### Albaraka Sanal POS Integration

```typescript
// packages/api/src/services/payment/albaraka.ts

import crypto from 'crypto';

interface AlbarakaConfig {
  merchantId: string;
  merchantPassword: string;
  terminalId: string;
  posnetId: string;
  encKey: string;
  baseUrl: string;
}

const config: AlbarakaConfig = {
  merchantId: process.env.ALBARAKA_MERCHANT_ID!,
  merchantPassword: process.env.ALBARAKA_MERCHANT_PASSWORD!,
  terminalId: process.env.ALBARAKA_TERMINAL_ID!,
  posnetId: process.env.ALBARAKA_POSNET_ID!,
  encKey: process.env.ALBARAKA_ENC_KEY!,
  baseUrl: process.env.NODE_ENV === 'production' 
    ? 'https://sanalpos.albarakaturk.com.tr'
    : 'https://testsanalpos.albarakaturk.com.tr',
};

interface PaymentRequest {
  orderId: string;
  amount: number;
  currency: 'TL';
  user: {
    id: string;
    email: string;
    name: string;
    phone: string;
    ip: string;
  };
  items: Array<{
    id: string;
    name: string;
    price: number;
    category: string;
  }>;
  installments?: number;
}

function generateMac(params: Record<string, string>): string {
  const data = Object.values(params).join('');
  return crypto.createHash('sha256').update(data + config.encKey).digest('hex');
}

export async function createCheckoutForm(req: PaymentRequest) {
  const amountInKurus = Math.round(req.amount * 100).toString().padStart(12, '0');
  
  const params = {
    mid: config.merchantId,
    tid: config.terminalId,
    posnetid: config.posnetId,
    xcip: req.user.ip,
    amount: amountInKurus,
    currency: 'TL',
    orderId: req.orderId,
    installment: (req.installments || 0).toString().padStart(2, '0'),
    tranType: 'Sale',
    successUrl: `${process.env.APP_URL}/api/webhooks/albaraka/success`,
    failUrl: `${process.env.APP_URL}/api/webhooks/albaraka/fail`,
  };
  
  const mac = generateMac(params);
  
  return {
    formUrl: `${config.baseUrl}/3dsecure/Initialize`,
    params: { ...params, mac },
    token: req.orderId,
    checkoutFormContent: buildFormHtml(params, mac),
  };
}

function buildFormHtml(params: Record<string, string>, mac: string): string {
  const inputs = Object.entries({ ...params, mac })
    .map(([key, value]) => `<input type="hidden" name="${key}" value="${value}">`)
    .join('\\n');
  
  return `
    <form id="albarakaForm" action="${config.baseUrl}/3dsecure/Initialize" method="POST">
      ${inputs}
    </form>
    <script>document.getElementById('albarakaForm').submit();</script>
  `;
}

export async function verifyPayment(payload: Record<string, string>): Promise<{
  status: string;
  paymentStatus: string;
  paymentId?: string;
  errorMessage?: string;
}> {
  const { orderId, authCode, procReturnCode, mdStatus, hash } = payload;
  
  // Verify hash
  const expectedHash = generateMac({
    orderId,
    authCode: authCode || '',
    procReturnCode,
    mdStatus,
  });
  
  if (hash !== expectedHash) {
    return { status: 'error', paymentStatus: 'FAILED', errorMessage: 'Invalid hash' };
  }
  
  // Check 3D Secure status
  if (mdStatus !== '1' && mdStatus !== '2' && mdStatus !== '3' && mdStatus !== '4') {
    return { status: 'error', paymentStatus: 'FAILED', errorMessage: '3D Secure failed' };
  }
  
  // Check transaction status
  if (procReturnCode === '00') {
    return { status: 'success', paymentStatus: 'SUCCESS', paymentId: authCode };
  }
  
  return { status: 'error', paymentStatus: 'FAILED', errorMessage: `Transaction failed: ${procReturnCode}` };
}
```

### Callback Security

```typescript
// apps/web/app/api/webhooks/albaraka/success/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { verifyPayment } from '@/services/payment/albaraka';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const payload: Record<string, string> = {};
    formData.forEach((value, key) => {
      payload[key] = value.toString();
    });
    
    // Verify payment with Albaraka
    const result = await verifyPayment(payload);
    
    if (result.status === 'success') {
      await handleSuccessfulPayment(payload.orderId, result.paymentId!);
      return NextResponse.redirect(
        `${process.env.APP_URL}/checkout/success?orderId=${payload.orderId}`
      );
    } else {
      await handleFailedPayment(payload.orderId, result.errorMessage!);
      return NextResponse.redirect(
        `${process.env.APP_URL}/checkout/failed?error=${encodeURIComponent(result.errorMessage!)}`
      );
    }
  } catch (error) {
    console.error('Albaraka callback error:', error);
    return NextResponse.redirect(`${process.env.APP_URL}/checkout/failed`);
  }
}

async function handleSuccessfulPayment(orderId: string, paymentId: string) {
  // Update order status in database
  await Order.findOneAndUpdate(
    { orderNumber: orderId },
    { 
      status: 'CONFIRMED', 
      albarakaPaymentId: paymentId,
      paidAt: new Date(),
      $push: {
        history: {
          status: 'CONFIRMED',
          note: 'Payment confirmed via Albaraka Sanal POS',
          createdAt: new Date(),
        },
      },
    }
  );
}
```

---

## 📋 Audit Logging

```typescript
// packages/api/src/lib/audit/logger.ts

import { AuditLog } from '@/lib/models';

type AuditAction = 
  | 'user.login'
  | 'user.logout'
  | 'user.register'
  | 'user.password_change'
  | 'order.create'
  | 'order.update'
  | 'order.cancel'
  | 'payment.success'
  | 'payment.failed'
  | 'admin.product.create'
  | 'admin.product.update'
  | 'admin.product.delete'
  | 'admin.user.update'
  | 'security.failed_login'
  | 'security.account_locked';

interface AuditLogData {
  userId?: string;
  action: AuditAction;
  entity?: string;
  entityId?: string;
  oldData?: Record<string, any>;
  newData?: Record<string, any>;
  metadata?: {
    ip?: string;
    userAgent?: string;
    requestId?: string;
    [key: string]: any;
  };
}

export async function auditLog(data: AuditLogData): Promise<void> {
  try {
    // Sanitize PII from logs
    const sanitizedData = sanitizePII(data);
    
    await AuditLog.create({
      userId: sanitizedData.userId,
      action: sanitizedData.action,
      entity: sanitizedData.entity,
      entityId: sanitizedData.entityId,
      oldValue: sanitizedData.oldData,
      newValue: sanitizedData.newData,
      ipAddress: sanitizedData.metadata?.ip,
      userAgent: sanitizedData.metadata?.userAgent,
    });
    
    // Also send to external logging service (Sentry/Datadog)
    if (isSecurityEvent(data.action)) {
      await sendSecurityAlert(sanitizedData);
    }
  } catch (error) {
    // Never fail the main operation due to logging
    console.error('Audit log failed:', error);
  }
}

function sanitizePII(data: AuditLogData): AuditLogData {
  const piiFields = ['password', 'passwordHash', 'creditCard', 'cvv'];
  
  const sanitize = (obj: any): any => {
    if (!obj || typeof obj !== 'object') return obj;
    
    const result: any = {};
    for (const [key, value] of Object.entries(obj)) {
      if (piiFields.includes(key.toLowerCase())) {
        result[key] = '[REDACTED]';
      } else if (typeof value === 'object') {
        result[key] = sanitize(value);
      } else {
        result[key] = value;
      }
    }
    return result;
  };
  
  return {
    ...data,
    oldData: sanitize(data.oldData),
    newData: sanitize(data.newData),
    metadata: sanitize(data.metadata),
  };
}

function isSecurityEvent(action: AuditAction): boolean {
  return action.startsWith('security.') || 
         action === 'user.password_change' ||
         action === 'payment.failed';
}
```

---

## 🔐 Environment Variables Security

```bash
# .env.example (NEVER commit actual .env files)

# Database (MongoDB Atlas)
MONGODB_URI="mongodb+srv://user:password@cluster.mongodb.net/zens?retryWrites=true&w=majority"

# Redis
REDIS_URL="rediss://user:password@host:6379"

# Authentication
JWT_SECRET="[GENERATE: openssl rand -hex 64]"
NEXTAUTH_SECRET="[GENERATE: openssl rand -hex 32]"
NEXTAUTH_URL="https://zensaksesuar.com"

# Payment - Albaraka Sanal POS (NEVER expose these client-side)
ALBARAKA_MERCHANT_ID="[FROM ALBARAKA]"
ALBARAKA_MERCHANT_PASSWORD="[FROM ALBARAKA]"
ALBARAKA_TERMINAL_ID="[FROM ALBARAKA]"
ALBARAKA_POSNET_ID="[FROM ALBARAKA]"
ALBARAKA_ENC_KEY="[FROM ALBARAKA]"

# Shipping - DHL API
DHL_API_KEY="[FROM DHL DEVELOPER PORTAL]"
DHL_API_SECRET="[FROM DHL DEVELOPER PORTAL]"
DHL_ACCOUNT_NUMBER="[YOUR DHL ACCOUNT]"

# AWS (use IAM roles in production when possible)
AWS_ACCESS_KEY_ID="..."
AWS_SECRET_ACCESS_KEY="..."
AWS_REGION="eu-central-1"
AWS_S3_BUCKET="zens-assets"

# Email
RESEND_API_KEY="re_..."

# Monitoring
SENTRY_DSN="https://...@sentry.io/..."
```

### Secret Management

```typescript
// Use secret management in production

// Option 1: Vercel Environment Variables (encrypted)
// Option 2: AWS Secrets Manager
// Option 3: HashiCorp Vault

// Example with AWS Secrets Manager
import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';

const client = new SecretsManagerClient({ region: 'eu-central-1' });

async function getSecret(secretName: string): Promise<string> {
  const command = new GetSecretValueCommand({ SecretId: secretName });
  const response = await client.send(command);
  return response.SecretString!;
}
```

---

## 🚨 Security Monitoring & Alerts

### Alert Triggers

| Event | Severity | Action |
|-------|----------|--------|
| 5+ failed logins (same IP) | Medium | Slack alert + CAPTCHA |
| Account locked | Medium | Email user + Slack alert |
| Admin login from new IP | High | Email admin + Slack alert |
| Payment fraud detected | Critical | Block + Slack + Email |
| WAF attack detected | High | Auto-block + Slack alert |
| Database query anomaly | Medium | Slack alert |
| High error rate (>5%) | High | PagerDuty + Slack |

### Security Checklist (Pre-Launch)

- [ ] All secrets rotated from development
- [ ] Database credentials are production-only
- [ ] SSL/TLS properly configured
- [ ] WAF rules tested and active
- [ ] Rate limiting configured
- [ ] CSRF protection verified
- [ ] CSP headers validated
- [ ] Penetration test completed
- [ ] Security audit completed
- [ ] Backup encryption verified
- [ ] Incident response plan documented
- [ ] KVKK (Turkish GDPR) compliance verified

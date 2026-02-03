# Zens Aksesuar - Internationalization (i18n)

## 🌍 Overview

Zens Aksesuar will be available in **Turkish (primary)** and **English** languages, serving both the domestic Turkish market and international customers.

---

## 📋 Language Strategy

```
┌─────────────────────────────────────────────────────────────────┐
│                      LANGUAGE CONFIGURATION                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Default Language: Turkish (tr)                                 │
│  Secondary Language: English (en)                                │
│                                                                  │
│  URL Structure:                                                  │
│  ├── zensaksesuar.com (Turkish - default)                       │
│  ├── zensaksesuar.com/en (English)                              │
│  └── zensaksesuar.com/tr (Turkish - explicit)                   │
│                                                                  │
│  Detection Priority:                                             │
│  1. URL path prefix (/en, /tr)                                  │
│  2. Cookie (NEXT_LOCALE)                                        │
│  3. Accept-Language header                                       │
│  4. Default (Turkish)                                           │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Technical Implementation

### Next.js Configuration

```typescript
// next.config.ts

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  i18n: {
    locales: ['tr', 'en'],
    defaultLocale: 'tr',
    localeDetection: true,
  },
};

export default nextConfig;
```

### App Router Structure

```
app/
├── [locale]/
│   ├── layout.tsx              # Root layout with locale
│   ├── page.tsx                # Homepage
│   ├── urunler/                # Products (Turkish URL)
│   │   ├── page.tsx
│   │   └── [slug]/page.tsx
│   ├── products/               # Products (English redirect)
│   │   └── [[...slug]]/page.tsx  # Redirects to /urunler
│   ├── takici/                 # Builder (Turkish URL)
│   │   └── page.tsx
│   ├── builder/                # Builder (English redirect)
│   │   └── page.tsx
│   ├── sepet/                  # Cart (Turkish)
│   │   └── page.tsx
│   ├── cart/                   # Cart (English redirect)
│   │   └── page.tsx
│   ├── hesabim/                # Account
│   │   └── ...
│   └── ...
├── api/                        # API routes (locale independent)
└── ...
```

### Middleware for Locale Handling

```typescript
// middleware.ts

import { NextRequest, NextResponse } from 'next/server';
import Negotiator from 'negotiator';
import { match } from '@formatjs/intl-localematcher';

const locales = ['tr', 'en'];
const defaultLocale = 'tr';

function getLocale(request: NextRequest): string {
  // Check for explicit cookie
  const localeCookie = request.cookies.get('NEXT_LOCALE')?.value;
  if (localeCookie && locales.includes(localeCookie)) {
    return localeCookie;
  }

  // Negotiate from Accept-Language header
  const negotiatorHeaders: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    negotiatorHeaders[key] = value;
  });

  const languages = new Negotiator({ headers: negotiatorHeaders }).languages();
  return match(languages, locales, defaultLocale);
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip API routes, static files, etc.
  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/images') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Check if locale is already in path
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (pathnameHasLocale) {
    return NextResponse.next();
  }

  // Redirect to locale-prefixed path
  const locale = getLocale(request);
  request.nextUrl.pathname = `/${locale}${pathname}`;
  
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  matcher: ['/((?!api|_next|images|favicon.ico).*)'],
};
```

---

## 📁 Translation Files Structure

```
messages/
├── tr/
│   ├── common.json       # Shared translations
│   ├── navigation.json   # Header, footer, menus
│   ├── products.json     # Product-related texts
│   ├── builder.json      # Jewelry builder texts
│   ├── cart.json         # Cart and checkout
│   ├── account.json      # User account pages
│   ├── errors.json       # Error messages
│   └── emails.json       # Email templates
├── en/
│   ├── common.json
│   ├── navigation.json
│   ├── products.json
│   ├── builder.json
│   ├── cart.json
│   ├── account.json
│   ├── errors.json
│   └── emails.json
└── index.ts              # Type-safe exports
```

---

## 📝 Translation Content

### Common Translations

```json
// messages/tr/common.json
{
  "brand": {
    "name": "Zens Aksesuar",
    "tagline": "Parçala, Birleştir, Kendin Ol",
    "description": "Modüler takı sistemi ile kendi benzersiz takılarınızı oluşturun"
  },
  "actions": {
    "add_to_cart": "Sepete Ekle",
    "buy_now": "Hemen Satın Al",
    "continue_shopping": "Alışverişe Devam Et",
    "checkout": "Ödemeye Geç",
    "save": "Kaydet",
    "cancel": "İptal",
    "delete": "Sil",
    "edit": "Düzenle",
    "view_all": "Tümünü Gör",
    "learn_more": "Daha Fazla Bilgi",
    "apply": "Uygula",
    "remove": "Kaldır"
  },
  "status": {
    "loading": "Yükleniyor...",
    "error": "Bir hata oluştu",
    "success": "Başarılı!",
    "in_stock": "Stokta",
    "out_of_stock": "Stokta Yok",
    "limited_stock": "Sınırlı Stok"
  },
  "validation": {
    "required": "Bu alan zorunludur",
    "email_invalid": "Geçerli bir e-posta adresi girin",
    "phone_invalid": "Geçerli bir telefon numarası girin",
    "password_min": "Şifre en az 8 karakter olmalıdır",
    "password_match": "Şifreler eşleşmiyor"
  },
  "currency": {
    "symbol": "₺",
    "code": "TRY"
  },
  "meta": {
    "title_suffix": " | Zens Aksesuar",
    "default_description": "Modüler takı sistemi ile kendi benzersiz takılarınızı oluşturun. Yüzük, kolye ve bileklik parçalarını birleştirerek size özel tasarımlar yaratın."
  }
}
```

```json
// messages/en/common.json
{
  "brand": {
    "name": "Zens Accessories",
    "tagline": "Break Apart, Build Together, Be Yourself",
    "description": "Create your unique jewelry with our modular jewelry system"
  },
  "actions": {
    "add_to_cart": "Add to Cart",
    "buy_now": "Buy Now",
    "continue_shopping": "Continue Shopping",
    "checkout": "Checkout",
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "edit": "Edit",
    "view_all": "View All",
    "learn_more": "Learn More",
    "apply": "Apply",
    "remove": "Remove"
  },
  "status": {
    "loading": "Loading...",
    "error": "An error occurred",
    "success": "Success!",
    "in_stock": "In Stock",
    "out_of_stock": "Out of Stock",
    "limited_stock": "Limited Stock"
  },
  "validation": {
    "required": "This field is required",
    "email_invalid": "Enter a valid email address",
    "phone_invalid": "Enter a valid phone number",
    "password_min": "Password must be at least 8 characters",
    "password_match": "Passwords do not match"
  },
  "currency": {
    "symbol": "€",
    "code": "EUR"
  },
  "meta": {
    "title_suffix": " | Zens Accessories",
    "default_description": "Create your unique jewelry with our modular jewelry system. Mix and match rings, necklaces, and bracelet parts to create designs that are uniquely yours."
  }
}
```

### Navigation Translations

```json
// messages/tr/navigation.json
{
  "header": {
    "menu": "Menü",
    "search": "Ara...",
    "search_placeholder": "Ürün, kategori veya stil ara...",
    "cart": "Sepet",
    "account": "Hesabım",
    "login": "Giriş Yap",
    "register": "Kayıt Ol"
  },
  "main_nav": {
    "home": "Ana Sayfa",
    "products": "Ürünler",
    "builder": "Takı Tasarla",
    "collections": "Koleksiyonlar",
    "about": "Hakkımızda",
    "contact": "İletişim"
  },
  "categories": {
    "all": "Tüm Ürünler",
    "rings": "Yüzükler",
    "ring_bands": "Yüzük Bantları",
    "ring_heads": "Yüzük Başları",
    "necklaces": "Kolyeler",
    "chains": "Zincirler",
    "pendants": "Uçlar",
    "bracelets": "Bileklikler",
    "bracelet_bands": "Bileklik Bantları",
    "charms": "Süsler"
  },
  "footer": {
    "about_us": "Hakkımızda",
    "customer_service": "Müşteri Hizmetleri",
    "policies": "Politikalar",
    "follow_us": "Bizi Takip Edin",
    "newsletter": "Bülten",
    "newsletter_text": "Yeni ürünler ve kampanyalardan haberdar olun",
    "subscribe": "Abone Ol",
    "copyright": "© {year} Zens Aksesuar. Tüm hakları saklıdır."
  },
  "footer_links": {
    "our_story": "Hikayemiz",
    "craftsmanship": "İşçilik",
    "sustainability": "Sürdürülebilirlik",
    "faq": "SSS",
    "shipping": "Kargo Bilgileri",
    "returns": "İade Politikası",
    "contact": "İletişim",
    "privacy": "Gizlilik Politikası",
    "terms": "Kullanım Şartları",
    "cookies": "Çerez Politikası"
  }
}
```

```json
// messages/en/navigation.json
{
  "header": {
    "menu": "Menu",
    "search": "Search...",
    "search_placeholder": "Search for products, categories or styles...",
    "cart": "Cart",
    "account": "My Account",
    "login": "Sign In",
    "register": "Sign Up"
  },
  "main_nav": {
    "home": "Home",
    "products": "Products",
    "builder": "Design Jewelry",
    "collections": "Collections",
    "about": "About",
    "contact": "Contact"
  },
  "categories": {
    "all": "All Products",
    "rings": "Rings",
    "ring_bands": "Ring Bands",
    "ring_heads": "Ring Heads",
    "necklaces": "Necklaces",
    "chains": "Chains",
    "pendants": "Pendants",
    "bracelets": "Bracelets",
    "bracelet_bands": "Bracelet Bands",
    "charms": "Charms"
  },
  "footer": {
    "about_us": "About Us",
    "customer_service": "Customer Service",
    "policies": "Policies",
    "follow_us": "Follow Us",
    "newsletter": "Newsletter",
    "newsletter_text": "Stay updated on new products and promotions",
    "subscribe": "Subscribe",
    "copyright": "© {year} Zens Accessories. All rights reserved."
  },
  "footer_links": {
    "our_story": "Our Story",
    "craftsmanship": "Craftsmanship",
    "sustainability": "Sustainability",
    "faq": "FAQ",
    "shipping": "Shipping Info",
    "returns": "Return Policy",
    "contact": "Contact",
    "privacy": "Privacy Policy",
    "terms": "Terms of Service",
    "cookies": "Cookie Policy"
  }
}
```

### Builder Translations

```json
// messages/tr/builder.json
{
  "page": {
    "title": "Takı Tasarla",
    "subtitle": "Kendi benzersiz takınızı oluşturun",
    "meta_description": "Zens modüler takı sistemi ile kendi tasarımınızı oluşturun. Parçaları seçin, birleştirin ve size özel bir takı yaratın."
  },
  "steps": {
    "select_type": "Takı Türünü Seçin",
    "select_base": "Taban Seçin",
    "select_components": "Parça Ekleyin",
    "customize": "Özelleştirin",
    "review": "İnceleyin"
  },
  "types": {
    "ring": "Yüzük",
    "necklace": "Kolye",
    "bracelet": "Bileklik"
  },
  "labels": {
    "base": "Taban",
    "component": "Parça",
    "size": "Beden",
    "material": "Malzeme",
    "color": "Renk",
    "quantity": "Adet"
  },
  "preview": {
    "title": "Önizleme",
    "rotate": "Döndür",
    "zoom": "Yakınlaştır",
    "reset": "Sıfırla"
  },
  "compatibility": {
    "compatible": "Uyumlu",
    "not_compatible": "Uyumsuz",
    "reason": "Sebep: {reason}",
    "check_failed": "Bu parça seçilen tabanla uyumlu değil"
  },
  "summary": {
    "title": "Tasarım Özeti",
    "base_price": "Taban Fiyatı",
    "components": "Parçalar",
    "total": "Toplam",
    "add_to_cart": "Sepete Ekle",
    "save_design": "Tasarımı Kaydet"
  },
  "messages": {
    "design_saved": "Tasarımınız kaydedildi",
    "added_to_cart": "Tasarımınız sepete eklendi",
    "select_base_first": "Önce bir taban seçin",
    "max_components": "Maksimum parça sayısına ulaştınız"
  }
}
```

```json
// messages/en/builder.json
{
  "page": {
    "title": "Design Your Jewelry",
    "subtitle": "Create your unique piece",
    "meta_description": "Create your own design with Zens modular jewelry system. Select parts, combine them, and craft a piece that's uniquely yours."
  },
  "steps": {
    "select_type": "Select Jewelry Type",
    "select_base": "Select Base",
    "select_components": "Add Components",
    "customize": "Customize",
    "review": "Review"
  },
  "types": {
    "ring": "Ring",
    "necklace": "Necklace",
    "bracelet": "Bracelet"
  },
  "labels": {
    "base": "Base",
    "component": "Component",
    "size": "Size",
    "material": "Material",
    "color": "Color",
    "quantity": "Quantity"
  },
  "preview": {
    "title": "Preview",
    "rotate": "Rotate",
    "zoom": "Zoom",
    "reset": "Reset"
  },
  "compatibility": {
    "compatible": "Compatible",
    "not_compatible": "Not Compatible",
    "reason": "Reason: {reason}",
    "check_failed": "This component is not compatible with the selected base"
  },
  "summary": {
    "title": "Design Summary",
    "base_price": "Base Price",
    "components": "Components",
    "total": "Total",
    "add_to_cart": "Add to Cart",
    "save_design": "Save Design"
  },
  "messages": {
    "design_saved": "Your design has been saved",
    "added_to_cart": "Your design has been added to cart",
    "select_base_first": "Select a base first",
    "max_components": "Maximum number of components reached"
  }
}
```

---

## 🔧 Translation Utilities

### Type-Safe Translations Hook

```typescript
// lib/i18n/use-translations.ts

import { useParams } from 'next/navigation';
import trCommon from '@/messages/tr/common.json';
import enCommon from '@/messages/en/common.json';
import trNav from '@/messages/tr/navigation.json';
import enNav from '@/messages/en/navigation.json';
// ... other imports

type Locale = 'tr' | 'en';

const translations = {
  tr: {
    common: trCommon,
    navigation: trNav,
    // ... other namespaces
  },
  en: {
    common: enCommon,
    navigation: enNav,
    // ... other namespaces
  },
};

type Namespace = keyof typeof translations.tr;

export function useTranslations<N extends Namespace>(namespace: N) {
  const params = useParams();
  const locale = (params.locale as Locale) || 'tr';
  
  const t = translations[locale][namespace];
  
  function translate(key: string, values?: Record<string, string | number>): string {
    const keys = key.split('.');
    let result: any = t;
    
    for (const k of keys) {
      result = result?.[k];
    }
    
    if (typeof result !== 'string') {
      console.warn(`Translation missing: ${namespace}.${key}`);
      return key;
    }
    
    // Replace interpolation values
    if (values) {
      return result.replace(/\{(\w+)\}/g, (_, name) => 
        String(values[name] ?? `{${name}}`)
      );
    }
    
    return result;
  }
  
  return translate;
}

// Usage in component
// const t = useTranslations('common');
// t('actions.add_to_cart') // "Sepete Ekle" or "Add to Cart"
```

### Server-Side Translations

```typescript
// lib/i18n/get-translations.ts

import 'server-only';
import { cache } from 'react';

type Locale = 'tr' | 'en';
type Namespace = 'common' | 'navigation' | 'products' | 'builder' | 'cart' | 'account' | 'errors';

export const getTranslations = cache(async (locale: Locale, namespace: Namespace) => {
  const translations = await import(`@/messages/${locale}/${namespace}.json`);
  return translations.default;
});

// Usage in Server Component
// const t = await getTranslations('tr', 'common');
```

---

## 💰 Currency & Number Formatting

### Configuration

```typescript
// lib/i18n/formatters.ts

type Locale = 'tr' | 'en';

const currencyConfig = {
  tr: { currency: 'TRY', symbol: '₺' },
  en: { currency: 'EUR', symbol: '€' },
};

export function formatPrice(amount: number, locale: Locale): string {
  const config = currencyConfig[locale];
  
  return new Intl.NumberFormat(locale === 'tr' ? 'tr-TR' : 'en-US', {
    style: 'currency',
    currency: config.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'tr' ? 'tr-TR' : 'en-US').format(value);
}

export function formatDate(date: Date, locale: Locale, style: 'short' | 'long' = 'short'): string {
  return new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-US', {
    dateStyle: style,
  }).format(date);
}

export function formatDateTime(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

// Examples:
// formatPrice(199.99, 'tr') → "₺199,99"
// formatPrice(199.99, 'en') → "€199.99"
// formatDate(new Date(), 'tr', 'long') → "15 Ocak 2025"
// formatDate(new Date(), 'en', 'long') → "January 15, 2025"
```

---

## 🔗 Localized URLs

### URL Mapping

```typescript
// lib/i18n/routes.ts

const routes = {
  tr: {
    home: '/',
    products: '/urunler',
    product: '/urun',
    builder: '/tasarla',
    cart: '/sepet',
    checkout: '/odeme',
    account: '/hesabim',
    orders: '/siparislerim',
    wishlist: '/favorilerim',
    about: '/hakkimizda',
    contact: '/iletisim',
    faq: '/sss',
    privacy: '/gizlilik-politikasi',
    terms: '/kullanim-sartlari',
    returns: '/iade-politikasi',
    shipping: '/kargo-bilgileri',
  },
  en: {
    home: '/',
    products: '/products',
    product: '/product',
    builder: '/builder',
    cart: '/cart',
    checkout: '/checkout',
    account: '/account',
    orders: '/orders',
    wishlist: '/wishlist',
    about: '/about',
    contact: '/contact',
    faq: '/faq',
    privacy: '/privacy-policy',
    terms: '/terms-of-service',
    returns: '/return-policy',
    shipping: '/shipping-info',
  },
};

type Locale = 'tr' | 'en';
type RouteKey = keyof typeof routes.tr;

export function getLocalizedPath(key: RouteKey, locale: Locale, params?: Record<string, string>): string {
  let path = `/${locale}${routes[locale][key]}`;
  
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      path += `/${value}`;
    });
  }
  
  return path;
}

// Usage:
// getLocalizedPath('products', 'tr') → "/tr/urunler"
// getLocalizedPath('product', 'en', { slug: 'gold-ring-band' }) → "/en/product/gold-ring-band"
```

### Link Component

```typescript
// components/ui/localized-link.tsx

'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getLocalizedPath } from '@/lib/i18n/routes';

interface LocalizedLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  route: RouteKey;
  params?: Record<string, string>;
  children: React.ReactNode;
}

export function LocalizedLink({ route, params, children, ...props }: LocalizedLinkProps) {
  const { locale } = useParams();
  const href = getLocalizedPath(route, locale as Locale, params);
  
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}
```

---

## 🔄 Language Switcher

```typescript
// components/language-switcher.tsx

'use client';

import { useParams, usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

const languages = [
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
];

export function LanguageSwitcher() {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  
  const currentLocale = params.locale as string;
  const currentLang = languages.find(l => l.code === currentLocale) || languages[0];
  
  const switchLanguage = (newLocale: string) => {
    // Replace current locale in pathname
    const newPathname = pathname.replace(`/${currentLocale}`, `/${newLocale}`);
    
    // Set cookie for persistence
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000`;
    
    router.push(newPathname);
    setIsOpen(false);
  };
  
  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-stone-100"
      >
        <span>{currentLang.flag}</span>
        <span className="hidden sm:inline">{currentLang.code.toUpperCase()}</span>
      </button>
      
      {isOpen && (
        <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg border border-stone-200">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => switchLanguage(lang.code)}
              className={`
                w-full flex items-center gap-3 px-4 py-2 text-left hover:bg-stone-50
                ${lang.code === currentLocale ? 'bg-stone-100' : ''}
              `}
            >
              <span>{lang.flag}</span>
              <span>{lang.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
```

---

## 📊 Database Translations

### Product Translations Table

```sql
-- Already defined in schema, but here's the approach:

CREATE TABLE product_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  locale VARCHAR(5) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  short_description VARCHAR(500),
  meta_title VARCHAR(255),
  meta_description VARCHAR(500),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(product_id, locale)
);

-- Category translations
CREATE TABLE category_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  locale VARCHAR(5) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  
  UNIQUE(category_id, locale)
);
```

### Fetching Translated Content

```typescript
// services/products/get-product.ts

export async function getProduct(slug: string, locale: Locale) {
  const product = await Product.findOne({ slug })
    .populate({
      path: 'translations',
      match: { locale }
    })
    .populate({
      path: 'variants',
      populate: {
        path: 'translations',
        match: { locale }
      }
    })
    .populate({
      path: 'category',
      populate: {
        path: 'translations',
        match: { locale }
      }
    });
  
  if (!product) return null;
  
  // Merge translations with fallback to Turkish
  const translation = product.translations[0] || await getFallbackTranslation(product._id);
  
  return {
    ...product.toObject(),
    name: translation.name,
    description: translation.description,
    // ... other translated fields
  };
}
```

---

## 📧 Email Translations

```typescript
// services/email/templates.ts

export const emailTemplates = {
  orderConfirmation: {
    tr: {
      subject: 'Siparişiniz Onaylandı - #{orderNumber}',
      greeting: 'Merhaba {name},',
      body: 'Siparişiniz başarıyla alındı ve işleme alındı.',
      orderDetails: 'Sipariş Detayları',
      shipping: 'Kargo Bilgileri',
      payment: 'Ödeme Bilgileri',
      total: 'Toplam',
      trackOrder: 'Siparişi Takip Et',
      support: 'Sorularınız için destek@zensaksesuar.com adresinden bize ulaşabilirsiniz.',
      thanks: 'Bizi tercih ettiğiniz için teşekkür ederiz!',
    },
    en: {
      subject: 'Order Confirmed - #{orderNumber}',
      greeting: 'Hello {name},',
      body: 'Your order has been received and is being processed.',
      orderDetails: 'Order Details',
      shipping: 'Shipping Information',
      payment: 'Payment Information',
      total: 'Total',
      trackOrder: 'Track Order',
      support: 'For questions, reach us at support@zensaksesuar.com',
      thanks: 'Thank you for choosing us!',
    },
  },
  // ... other email templates
};
```

---

## 🔍 SEO Considerations

### Hreflang Tags

```typescript
// app/[locale]/layout.tsx

export async function generateMetadata({ params }: { params: { locale: string } }) {
  const locale = params.locale;
  const t = await getTranslations(locale as Locale, 'common');
  
  return {
    title: t.brand.name,
    description: t.brand.description,
    alternates: {
      canonical: `https://zensaksesuar.com/${locale}`,
      languages: {
        'tr': 'https://zensaksesuar.com/tr',
        'en': 'https://zensaksesuar.com/en',
        'x-default': 'https://zensaksesuar.com/tr',
      },
    },
  };
}
```

### Sitemap Generation

```typescript
// app/sitemap.ts

import { MetadataRoute } from 'next';

const locales = ['tr', 'en'];
const routes = ['', '/urunler', '/tasarla', '/hakkimizda', '/iletisim'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = locales.flatMap((locale) =>
    routes.map((route) => ({
      url: `https://zensaksesuar.com/${locale}${route}`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: route === '' ? 1 : 0.8,
    }))
  );
  
  // Add dynamic product pages
  const products = await Product.find({ status: 'ACTIVE' })
    .select('slug updatedAt');
  
  const productPages = locales.flatMap((locale) =>
    products.map((product) => ({
      url: `https://zensaksesuar.com/${locale}/${locale === 'tr' ? 'urun' : 'product'}/${product.slug}`,
      lastModified: product.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }))
  );
  
  return [...staticPages, ...productPages];
}
```

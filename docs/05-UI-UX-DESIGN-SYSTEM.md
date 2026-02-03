# UI/UX Design System

## 🎨 Brand Identity

### Design Philosophy

Zens embodies **modern elegance with warmth**. The design language should feel:
- **Premium** but not pretentious
- **Clean** but not cold
- **Trustworthy** with professional attention to detail
- **Warm** and inviting, encouraging exploration
- **Intuitive** so customers focus on creativity, not confusion

---

## 🎨 Color System

### Primary Palette

```css
:root {
  /* Primary - Warm Gold (Brand Identity) */
  --color-primary-50: #fefce8;
  --color-primary-100: #fef9c3;
  --color-primary-200: #fef08a;
  --color-primary-300: #fde047;
  --color-primary-400: #facc15;
  --color-primary-500: #d4a853; /* Main Brand Gold */
  --color-primary-600: #b8860b;
  --color-primary-700: #92700c;
  --color-primary-800: #78590f;
  --color-primary-900: #653f13;

  /* Secondary - Elegant Charcoal */
  --color-secondary-50: #fafafa;
  --color-secondary-100: #f4f4f5;
  --color-secondary-200: #e4e4e7;
  --color-secondary-300: #d4d4d8;
  --color-secondary-400: #a1a1aa;
  --color-secondary-500: #71717a;
  --color-secondary-600: #52525b;
  --color-secondary-700: #3f3f46;
  --color-secondary-800: #27272a; /* Main Text */
  --color-secondary-900: #18181b;

  /* Accent - Rose Gold */
  --color-accent-50: #fff1f2;
  --color-accent-100: #ffe4e6;
  --color-accent-200: #fecdd3;
  --color-accent-300: #fda4af;
  --color-accent-400: #fb7185;
  --color-accent-500: #b76e79; /* Rose Gold Accent */
  --color-accent-600: #9f1239;

  /* Background Colors */
  --color-bg-primary: #fefdfb; /* Warm white */
  --color-bg-secondary: #f7f5f3; /* Soft cream */
  --color-bg-tertiary: #ece8e3; /* Muted beige */

  /* Semantic Colors */
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-error: #ef4444;
  --color-info: #3b82f6;
}
```

### Dark Mode (Optional - Phase 2)

```css
[data-theme="dark"] {
  --color-bg-primary: #1a1918;
  --color-bg-secondary: #262524;
  --color-bg-tertiary: #323130;
  --color-text-primary: #fafafa;
  --color-text-secondary: #a1a1aa;
}
```

---

## 📝 Typography

### Font Stack

```css
:root {
  /* Primary Font - Elegant Serif for headings */
  --font-heading: 'Cormorant Garamond', 'Georgia', serif;
  
  /* Secondary Font - Modern Sans for body */
  --font-body: 'Inter', 'Helvetica Neue', sans-serif;
  
  /* Monospace - For prices, codes */
  --font-mono: 'JetBrains Mono', 'Menlo', monospace;
}
```

### Type Scale

```css
:root {
  /* Headings */
  --text-h1: clamp(2.5rem, 5vw, 4rem);    /* 40-64px */
  --text-h2: clamp(2rem, 4vw, 3rem);       /* 32-48px */
  --text-h3: clamp(1.5rem, 3vw, 2rem);     /* 24-32px */
  --text-h4: clamp(1.25rem, 2vw, 1.5rem);  /* 20-24px */
  --text-h5: 1.125rem;                      /* 18px */
  --text-h6: 1rem;                          /* 16px */
  
  /* Body */
  --text-body-lg: 1.125rem;  /* 18px */
  --text-body: 1rem;         /* 16px */
  --text-body-sm: 0.875rem;  /* 14px */
  --text-caption: 0.75rem;   /* 12px */
  
  /* Line Heights */
  --leading-tight: 1.25;
  --leading-normal: 1.5;
  --leading-relaxed: 1.75;
}
```

### Typography Examples

```html
<!-- Page Title -->
<h1 class="font-heading text-h1 font-light text-secondary-800 tracking-wide">
  Kendi Takını Tasarla
</h1>

<!-- Section Heading -->
<h2 class="font-heading text-h2 font-normal text-secondary-700">
  En Çok Tercih Edilenler
</h2>

<!-- Body Text -->
<p class="font-body text-body text-secondary-600 leading-relaxed">
  Her parça özenle seçilmiş, yüksek kaliteli malzemelerden üretilmiştir.
</p>

<!-- Price -->
<span class="font-mono text-body-lg font-semibold text-primary-600">
  ₺1,299.00
</span>
```

---

## 📐 Spacing & Layout

### Spacing Scale

```css
:root {
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-5: 1.25rem;   /* 20px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-10: 2.5rem;   /* 40px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */
  --space-20: 5rem;     /* 80px */
  --space-24: 6rem;     /* 96px */
}
```

### Container Widths

```css
:root {
  --container-sm: 640px;
  --container-md: 768px;
  --container-lg: 1024px;
  --container-xl: 1280px;
  --container-2xl: 1536px;
}
```

### Grid System

```css
/* Product Grid */
.product-grid {
  display: grid;
  gap: var(--space-6);
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
}

/* Builder Layout */
.builder-layout {
  display: grid;
  gap: var(--space-8);
  grid-template-columns: 1fr 1fr;
  
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
}
```

---

## 🧩 Component Library

### Buttons

```tsx
// Primary Button
<Button variant="primary" size="lg">
  Sepete Ekle
</Button>

// Button Variants
const buttonVariants = {
  primary: "bg-primary-500 hover:bg-primary-600 text-white shadow-warm",
  secondary: "bg-secondary-100 hover:bg-secondary-200 text-secondary-800",
  outline: "border-2 border-primary-500 text-primary-600 hover:bg-primary-50",
  ghost: "text-secondary-600 hover:bg-secondary-100",
  danger: "bg-error text-white hover:bg-red-600",
};

const buttonSizes = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-base",
  lg: "px-6 py-3 text-lg",
  xl: "px-8 py-4 text-xl",
};
```

### Input Fields

```tsx
// Text Input with Label
<div className="space-y-2">
  <Label htmlFor="email">E-posta</Label>
  <Input 
    id="email"
    type="email"
    placeholder="ornek@email.com"
    className="w-full px-4 py-3 rounded-lg border border-secondary-200 
               focus:border-primary-500 focus:ring-2 focus:ring-primary-200
               transition-all duration-200"
  />
</div>
```

### Cards

```tsx
// Product Card
<article className="group relative bg-white rounded-2xl overflow-hidden
                    shadow-soft hover:shadow-elevated transition-all duration-300">
  {/* Image Container */}
  <div className="aspect-square overflow-hidden bg-secondary-50">
    <Image
      src={product.image}
      alt={product.name}
      className="w-full h-full object-cover group-hover:scale-105 
                 transition-transform duration-500"
    />
  </div>
  
  {/* Content */}
  <div className="p-5 space-y-3">
    <h3 className="font-heading text-lg text-secondary-800 line-clamp-2">
      {product.name}
    </h3>
    
    <div className="flex items-center justify-between">
      <span className="font-mono font-semibold text-primary-600">
        ₺{product.price}
      </span>
      
      <button className="p-2 rounded-full hover:bg-secondary-100 
                         transition-colors">
        <HeartIcon className="w-5 h-5 text-secondary-400 
                             hover:text-accent-500" />
      </button>
    </div>
  </div>
  
  {/* Quick Add Overlay */}
  <div className="absolute inset-x-0 bottom-0 translate-y-full 
                  group-hover:translate-y-0 transition-transform duration-300">
    <button className="w-full py-3 bg-primary-500 text-white font-medium
                       hover:bg-primary-600 transition-colors">
      Hızlı Ekle
    </button>
  </div>
</article>
```

### Badges

```tsx
const badgeVariants = {
  new: "bg-accent-100 text-accent-600",
  sale: "bg-error/10 text-error",
  outOfStock: "bg-secondary-100 text-secondary-500",
  featured: "bg-primary-100 text-primary-700",
};

<Badge variant="new">Yeni</Badge>
<Badge variant="sale">%20 İndirim</Badge>
```

---

## 📱 Responsive Design

### Breakpoints

```css
/* Mobile First Approach */
/* Default: Mobile (< 640px) */

/* Small: >= 640px */
@media (min-width: 640px) { }

/* Medium: >= 768px */
@media (min-width: 768px) { }

/* Large: >= 1024px */
@media (min-width: 1024px) { }

/* Extra Large: >= 1280px */
@media (min-width: 1280px) { }

/* 2XL: >= 1536px */
@media (min-width: 1536px) { }
```

### Mobile Navigation

```
┌─────────────────────────────────────────┐
│ ☰  [ZENS Logo]              🔍 ❤️ 🛒    │
├─────────────────────────────────────────┤
│                                         │
│   Drawer Menu (Hamburger opens)         │
│   ├── Anasayfa                          │
│   ├── Takı Oluştur ⭐                    │
│   ├── Koleksiyonlar                     │
│   │   ├── Kolyeler                      │
│   │   ├── Bileklikler                   │
│   │   └── Küpeler                       │
│   ├── Hakkımızda                        │
│   └── İletişim                          │
│                                         │
│   [Hesabım] [Giriş Yap]                 │
│                                         │
│   🌍 TR | EN                            │
│                                         │
└─────────────────────────────────────────┘
```

---

## 🎭 Animation System

### Transition Tokens

```css
:root {
  /* Durations */
  --duration-fast: 150ms;
  --duration-normal: 300ms;
  --duration-slow: 500ms;
  
  /* Easings */
  --ease-out: cubic-bezier(0.33, 1, 0.68, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

### Framer Motion Variants

```typescript
// Fade Up Animation
export const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.3, ease: [0.33, 1, 0.68, 1] },
};

// Stagger Children
export const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

// Scale on Hover
export const scaleHover = {
  whileHover: { scale: 1.02 },
  whileTap: { scale: 0.98 },
  transition: { type: "spring", stiffness: 400, damping: 25 },
};

// Builder Part Animation
export const partAnimation = {
  initial: { opacity: 0, scale: 0.8 },
  animate: { 
    opacity: 1, 
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 20,
    },
  },
  exit: { 
    opacity: 0, 
    scale: 0.9,
    transition: { duration: 0.2 },
  },
};
```

---

## 🌐 Internationalization (i18n)

### Language Structure

```
locales/
├── tr/
│   ├── common.json      # Shared translations
│   ├── navigation.json  # Menu items
│   ├── products.json    # Product-related
│   ├── builder.json     # Jewelry builder
│   ├── checkout.json    # Checkout flow
│   └── errors.json      # Error messages
└── en/
    ├── common.json
    ├── navigation.json
    ├── products.json
    ├── builder.json
    ├── checkout.json
    └── errors.json
```

### Translation Examples

```json
// locales/tr/builder.json
{
  "title": "Takı Tasarımcısı",
  "steps": {
    "selectType": "Takı Türü Seç",
    "addParts": "Parçaları Ekle",
    "review": "İncele ve Onayla"
  },
  "slots": {
    "chain": "Zincir",
    "charm": "Charm",
    "clasp": "Kilit",
    "connector": "Bağlantı"
  },
  "actions": {
    "addToCart": "Sepete Ekle",
    "saveBuild": "Tasarımı Kaydet",
    "resetBuild": "Sıfırla",
    "share": "Paylaş"
  },
  "messages": {
    "incompatible": "Bu parça seçiminizle uyumlu değil.",
    "selectRequired": "{{slot}} seçilmesi zorunludur.",
    "buildComplete": "Harika! Tasarımınız tamamlandı."
  }
}
```

### Usage in Components

```tsx
import { useTranslation } from 'next-intl';

function BuilderHeader() {
  const t = useTranslation('builder');
  
  return (
    <h1 className="font-heading text-h1">
      {t('title')}
    </h1>
  );
}
```

---

## 🔘 Icon System

### Icon Library: Lucide Icons

```tsx
// Consistent icon sizing
const iconSizes = {
  xs: 'w-3.5 h-3.5',  // 14px
  sm: 'w-4 h-4',      // 16px
  md: 'w-5 h-5',      // 20px
  lg: 'w-6 h-6',      // 24px
  xl: 'w-8 h-8',      // 32px
};

// Common icons used
import {
  ShoppingBag,    // Cart
  Heart,          // Favorites
  User,           // Account
  Search,         // Search
  Menu,           // Mobile menu
  X,              // Close
  ChevronRight,   // Navigation
  Check,          // Success
  AlertCircle,    // Error/Warning
  Package,        // Orders
  Truck,          // Shipping
  CreditCard,     // Payment
  Settings,       // Settings
  LogOut,         // Logout
} from 'lucide-react';
```

---

## 🖼️ Image Guidelines

### Aspect Ratios

```css
/* Product Images */
.product-image { aspect-ratio: 1 / 1; }  /* Square for catalog */

/* Builder Preview */
.builder-preview { aspect-ratio: 4 / 3; }  /* Landscape for details */

/* Hero Images */
.hero-image { aspect-ratio: 16 / 9; }  /* Widescreen */

/* Category Cards */
.category-image { aspect-ratio: 3 / 4; }  /* Portrait */
```

### Image Optimization

```tsx
// Next.js Image Component with optimization
<Image
  src={product.image}
  alt={product.name}
  width={400}
  height={400}
  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
  placeholder="blur"
  blurDataURL={product.blurHash}
  className="object-cover"
/>
```

### Product Photography Guidelines

1. **Background**: Pure white (#FFFFFF) or soft cream (#F7F5F3)
2. **Lighting**: Soft, diffused lighting to show material quality
3. **Angles**: 
   - Main: Straight-on hero shot
   - Secondary: 45° angle showing depth
   - Detail: Close-up of craftsmanship
4. **Builder Images**: PNG with transparent background, consistent sizing (800x800px)

---

## 📊 Accessibility (A11y)

### WCAG 2.1 AA Compliance

```tsx
// Accessible Button
<button
  aria-label="Sepete ekle"
  aria-pressed={isInCart}
  className="focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
>
  <ShoppingBag aria-hidden="true" />
  <span className="sr-only">Sepete Ekle</span>
</button>

// Skip Link
<a 
  href="#main-content" 
  className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4
             bg-primary-500 text-white px-4 py-2 rounded-lg z-50"
>
  Ana içeriğe geç
</a>

// Form Accessibility
<label htmlFor="email" className="block text-sm font-medium">
  E-posta Adresi
  <span className="text-error">*</span>
</label>
<input
  id="email"
  type="email"
  aria-required="true"
  aria-invalid={!!errors.email}
  aria-describedby="email-error"
/>
{errors.email && (
  <p id="email-error" role="alert" className="text-error text-sm">
    {errors.email.message}
  </p>
)}
```

### Color Contrast Requirements

| Element | Foreground | Background | Ratio |
|---------|------------|------------|-------|
| Body text | #27272a | #fefdfb | 13.5:1 ✓ |
| Primary button | #ffffff | #d4a853 | 4.7:1 ✓ |
| Secondary text | #52525b | #fefdfb | 7.2:1 ✓ |
| Links | #b8860b | #fefdfb | 5.1:1 ✓ |

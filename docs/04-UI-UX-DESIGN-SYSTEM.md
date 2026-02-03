# Zens Aksesuar - UI/UX Design System

## 🎨 Brand Identity

### Brand Essence
**Zens** embodies elegance, personalization, and modern craftsmanship. The brand allows customers to express their unique style through custom jewelry combinations.

### Brand Attributes
- **Elegant** - Refined, sophisticated, timeless
- **Warm** - Inviting, personal, approachable
- **Trustworthy** - Reliable, secure, transparent
- **Premium** - High-quality, exclusive, valuable

### Brand Voice
- Friendly yet professional
- Confident but not arrogant
- Helpful and guiding
- Personal and warm

---

## 🎨 Color Palette

### Primary Colors

```css
:root {
  /* Charcoal - Primary Brand Color */
  --charcoal-50: #f6f6f6;
  --charcoal-100: #e7e7e7;
  --charcoal-200: #d1d1d1;
  --charcoal-300: #b0b0b0;
  --charcoal-400: #888888;
  --charcoal-500: #6d6d6d;
  --charcoal-600: #5d5d5d;
  --charcoal-700: #4f4f4f;
  --charcoal-800: #454545;
  --charcoal-900: #3d3d3d;
  --charcoal-950: #1a1a1a; /* Primary */

  /* Gold - Accent Color */
  --gold-50: #fbf9f1;
  --gold-100: #f5f0dc;
  --gold-200: #eadeb7;
  --gold-300: #dcc68a;
  --gold-400: #d4af37; /* Primary Gold */
  --gold-500: #c49a2c;
  --gold-600: #a97b24;
  --gold-700: #885c20;
  --gold-800: #714a21;
  --gold-900: #613f21;
  --gold-950: #38200f;

  /* Cream - Background */
  --cream-50: #fdfcfa;
  --cream-100: #f9f7f3;
  --cream-200: #f5f5f0; /* Primary Cream */
  --cream-300: #e8e4db;
  --cream-400: #d6cfc1;
  --cream-500: #c4b9a6;
  --cream-600: #b0a08a;
  --cream-700: #9a8773;
  --cream-800: #7f6f60;
  --cream-900: #695c50;
  --cream-950: #382f29;

  /* Rose Gold - Secondary Accent */
  --rose-50: #fdf4f3;
  --rose-100: #fce8e6;
  --rose-200: #f9d5d0;
  --rose-300: #f4b4ac;
  --rose-400: #e8877a;
  --rose-500: #b76e5f; /* Primary Rose */
  --rose-600: #a25a4c;
  --rose-700: #87493e;
  --rose-800: #713f37;
  --rose-900: #5f3832;
  --rose-950: #331b17;
}
```

### Semantic Colors

```css
:root {
  /* Success */
  --success-50: #f0fdf4;
  --success-500: #22c55e;
  --success-700: #15803d;

  /* Warning */
  --warning-50: #fffbeb;
  --warning-500: #f59e0b;
  --warning-700: #b45309;

  /* Error */
  --error-50: #fef2f2;
  --error-500: #ef4444;
  --error-700: #b91c1c;

  /* Info */
  --info-50: #eff6ff;
  --info-500: #3b82f6;
  --info-700: #1d4ed8;
}
```

### Tailwind Configuration

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        charcoal: {
          50: '#f6f6f6',
          100: '#e7e7e7',
          200: '#d1d1d1',
          300: '#b0b0b0',
          400: '#888888',
          500: '#6d6d6d',
          600: '#5d5d5d',
          700: '#4f4f4f',
          800: '#454545',
          900: '#3d3d3d',
          950: '#1a1a1a',
        },
        gold: {
          50: '#fbf9f1',
          100: '#f5f0dc',
          200: '#eadeb7',
          300: '#dcc68a',
          400: '#d4af37',
          500: '#c49a2c',
          600: '#a97b24',
          700: '#885c20',
          800: '#714a21',
          900: '#613f21',
          950: '#38200f',
        },
        cream: {
          50: '#fdfcfa',
          100: '#f9f7f3',
          200: '#f5f5f0',
          300: '#e8e4db',
          400: '#d6cfc1',
          500: '#c4b9a6',
        },
        rose: {
          50: '#fdf4f3',
          100: '#fce8e6',
          200: '#f9d5d0',
          300: '#f4b4ac',
          400: '#e8877a',
          500: '#b76e5f',
          600: '#a25a4c',
          700: '#87493e',
        },
      },
    },
  },
};
```

---

## 📝 Typography

### Font Families

**Primary Font: Cormorant Garamond** (Headings & Display)
- Elegant serif font that conveys luxury and sophistication
- Used for headlines, product names, and brand elements

**Secondary Font: Inter** (Body & UI)
- Clean, modern sans-serif for excellent readability
- Used for body text, UI elements, and functional text

```css
:root {
  --font-display: 'Cormorant Garamond', Georgia, serif;
  --font-body: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}
```

### Type Scale

```css
/* Tailwind Typography Config */
fontSize: {
  'xs': ['0.75rem', { lineHeight: '1rem' }],      // 12px
  'sm': ['0.875rem', { lineHeight: '1.25rem' }],  // 14px
  'base': ['1rem', { lineHeight: '1.5rem' }],     // 16px
  'lg': ['1.125rem', { lineHeight: '1.75rem' }],  // 18px
  'xl': ['1.25rem', { lineHeight: '1.75rem' }],   // 20px
  '2xl': ['1.5rem', { lineHeight: '2rem' }],      // 24px
  '3xl': ['1.875rem', { lineHeight: '2.25rem' }], // 30px
  '4xl': ['2.25rem', { lineHeight: '2.5rem' }],   // 36px
  '5xl': ['3rem', { lineHeight: '1' }],           // 48px
  '6xl': ['3.75rem', { lineHeight: '1' }],        // 60px
  '7xl': ['4.5rem', { lineHeight: '1' }],         // 72px
}
```

### Typography Usage

| Element | Font | Size | Weight | Color |
|---------|------|------|--------|-------|
| H1 (Hero) | Cormorant | 5xl-7xl | 500 | charcoal-950 |
| H2 (Section) | Cormorant | 3xl-4xl | 500 | charcoal-950 |
| H3 (Card) | Cormorant | 2xl | 500 | charcoal-950 |
| H4 (Subsection) | Inter | xl | 600 | charcoal-900 |
| Body Large | Inter | lg | 400 | charcoal-700 |
| Body | Inter | base | 400 | charcoal-700 |
| Body Small | Inter | sm | 400 | charcoal-600 |
| Caption | Inter | xs | 400 | charcoal-500 |
| Button | Inter | sm-base | 500-600 | varies |
| Price | Cormorant | xl-2xl | 600 | charcoal-950 |

---

## 📐 Spacing System

### Base Unit: 4px

```css
spacing: {
  px: '1px',
  0: '0px',
  0.5: '0.125rem',  // 2px
  1: '0.25rem',     // 4px
  1.5: '0.375rem',  // 6px
  2: '0.5rem',      // 8px
  2.5: '0.625rem',  // 10px
  3: '0.75rem',     // 12px
  3.5: '0.875rem',  // 14px
  4: '1rem',        // 16px
  5: '1.25rem',     // 20px
  6: '1.5rem',      // 24px
  7: '1.75rem',     // 28px
  8: '2rem',        // 32px
  9: '2.25rem',     // 36px
  10: '2.5rem',     // 40px
  11: '2.75rem',    // 44px
  12: '3rem',       // 48px
  14: '3.5rem',     // 56px
  16: '4rem',       // 64px
  20: '5rem',       // 80px
  24: '6rem',       // 96px
  28: '7rem',       // 112px
  32: '8rem',       // 128px
}
```

### Component Spacing Guidelines

| Component | Padding | Margin |
|-----------|---------|--------|
| Button (sm) | 8px 16px | - |
| Button (md) | 12px 24px | - |
| Button (lg) | 16px 32px | - |
| Card | 24px | 16px |
| Section | 64px 0 | - |
| Container | 0 24px (mobile), 0 48px (desktop) | - |
| Input | 12px 16px | 8px 0 |
| Modal | 32px | - |

---

## 🔲 Component Library

### Buttons

```tsx
// Primary Button
<button className="
  bg-charcoal-950 text-white
  hover:bg-charcoal-800
  active:bg-charcoal-900
  disabled:bg-charcoal-300 disabled:cursor-not-allowed
  px-6 py-3
  text-sm font-medium
  rounded-full
  transition-all duration-200
  shadow-sm hover:shadow-md
">
  Add to Cart
</button>

// Secondary Button
<button className="
  bg-transparent text-charcoal-950
  border border-charcoal-950
  hover:bg-charcoal-950 hover:text-white
  active:bg-charcoal-800
  disabled:border-charcoal-300 disabled:text-charcoal-300
  px-6 py-3
  text-sm font-medium
  rounded-full
  transition-all duration-200
">
  View Details
</button>

// Gold Accent Button (CTA)
<button className="
  bg-gold-400 text-charcoal-950
  hover:bg-gold-500
  active:bg-gold-600
  px-6 py-3
  text-sm font-semibold
  rounded-full
  transition-all duration-200
  shadow-sm hover:shadow-md
">
  Design Your Jewelry
</button>

// Ghost Button
<button className="
  bg-transparent text-charcoal-700
  hover:text-charcoal-950 hover:bg-charcoal-100
  px-4 py-2
  text-sm font-medium
  rounded-lg
  transition-all duration-200
">
  Learn More
</button>

// Icon Button
<button className="
  w-10 h-10
  flex items-center justify-center
  bg-transparent
  hover:bg-charcoal-100
  rounded-full
  transition-all duration-200
">
  <HeartIcon className="w-5 h-5 text-charcoal-700" />
</button>
```

### Cards

```tsx
// Product Card
<div className="
  group
  bg-white
  rounded-2xl
  overflow-hidden
  shadow-soft
  hover:shadow-hover
  transition-all duration-300
">
  <div className="aspect-square relative overflow-hidden bg-cream-100">
    <img 
      src={image} 
      alt={name}
      className="
        w-full h-full object-cover
        group-hover:scale-105
        transition-transform duration-500
      "
    />
    {/* Quick actions */}
    <div className="
      absolute inset-0
      bg-charcoal-950/0 group-hover:bg-charcoal-950/10
      transition-all duration-300
      flex items-end justify-center
      pb-4
    ">
      <button className="
        opacity-0 group-hover:opacity-100
        translate-y-2 group-hover:translate-y-0
        transition-all duration-300
        bg-white px-4 py-2 rounded-full text-sm font-medium
        shadow-lg
      ">
        Quick View
      </button>
    </div>
  </div>
  <div className="p-4">
    <h3 className="font-display text-lg text-charcoal-950">{name}</h3>
    <p className="text-sm text-charcoal-500 mt-1">{category}</p>
    <div className="flex items-center justify-between mt-3">
      <span className="font-display text-xl text-charcoal-950">₺{price}</span>
      <button className="text-charcoal-400 hover:text-gold-500 transition-colors">
        <HeartIcon className="w-5 h-5" />
      </button>
    </div>
  </div>
</div>
```

### Form Inputs

```tsx
// Text Input
<div className="space-y-1.5">
  <label className="text-sm font-medium text-charcoal-700">
    Email Address
  </label>
  <input 
    type="email"
    className="
      w-full
      px-4 py-3
      bg-white
      border border-charcoal-200
      rounded-xl
      text-charcoal-950
      placeholder:text-charcoal-400
      focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400
      transition-all duration-200
    "
    placeholder="you@example.com"
  />
</div>

// Select
<div className="space-y-1.5">
  <label className="text-sm font-medium text-charcoal-700">
    Material
  </label>
  <select className="
    w-full
    px-4 py-3
    bg-white
    border border-charcoal-200
    rounded-xl
    text-charcoal-950
    focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400
    appearance-none
    bg-[url('/icons/chevron-down.svg')] bg-no-repeat bg-[right_1rem_center]
    transition-all duration-200
  ">
    <option>Gold</option>
    <option>Silver</option>
    <option>Rose Gold</option>
  </select>
</div>

// Checkbox
<label className="flex items-center gap-3 cursor-pointer group">
  <div className="relative">
    <input type="checkbox" className="peer sr-only" />
    <div className="
      w-5 h-5
      border-2 border-charcoal-300
      rounded
      peer-checked:bg-charcoal-950 peer-checked:border-charcoal-950
      transition-all duration-200
    " />
    <CheckIcon className="
      absolute inset-0 w-5 h-5 text-white
      opacity-0 peer-checked:opacity-100
      transition-opacity duration-200
    " />
  </div>
  <span className="text-sm text-charcoal-700 group-hover:text-charcoal-950">
    I agree to the terms
  </span>
</label>
```

### Shadows

```css
boxShadow: {
  'soft': '0 2px 8px -2px rgba(26, 26, 26, 0.08), 0 4px 16px -4px rgba(26, 26, 26, 0.12)',
  'hover': '0 4px 16px -4px rgba(26, 26, 26, 0.12), 0 8px 32px -8px rgba(26, 26, 26, 0.16)',
  'card': '0 1px 3px rgba(26, 26, 26, 0.04), 0 4px 12px rgba(26, 26, 26, 0.08)',
  'dropdown': '0 4px 6px -1px rgba(26, 26, 26, 0.1), 0 2px 4px -2px rgba(26, 26, 26, 0.1)',
  'modal': '0 25px 50px -12px rgba(26, 26, 26, 0.25)',
}
```

---

## 📱 Responsive Design

### Breakpoints

```css
screens: {
  'sm': '640px',   // Small devices (phones landscape)
  'md': '768px',   // Medium devices (tablets)
  'lg': '1024px',  // Large devices (laptops)
  'xl': '1280px',  // Extra large (desktops)
  '2xl': '1536px', // 2X Extra large (large desktops)
}
```

### Container Widths

```css
container: {
  center: true,
  padding: {
    DEFAULT: '1rem',
    sm: '1.5rem',
    lg: '2rem',
  },
  screens: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
  },
}
```

### Responsive Patterns

**Mobile-First Grid**
```tsx
<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
  {products.map(product => (
    <ProductCard key={product.id} {...product} />
  ))}
</div>
```

**Responsive Typography**
```tsx
<h1 className="
  font-display
  text-3xl sm:text-4xl md:text-5xl lg:text-6xl
  text-charcoal-950
">
  Create Your Perfect Jewelry
</h1>
```

---

## ✨ Animation & Transitions

### Transition Presets

```css
transitionDuration: {
  DEFAULT: '200ms',
  fast: '150ms',
  slow: '300ms',
  slower: '500ms',
}

transitionTimingFunction: {
  DEFAULT: 'cubic-bezier(0.4, 0, 0.2, 1)',
  bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  smooth: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
}
```

### Framer Motion Variants

```typescript
// Fade in up
export const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 20 },
  transition: { duration: 0.3, ease: 'easeOut' }
};

// Stagger children
export const staggerContainer = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
};

// Scale on hover
export const scaleOnHover = {
  whileHover: { scale: 1.02 },
  whileTap: { scale: 0.98 },
  transition: { type: 'spring', stiffness: 400, damping: 17 }
};

// Slide in from right
export const slideInRight = {
  initial: { opacity: 0, x: 100 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 100 },
  transition: { duration: 0.3, ease: 'easeInOut' }
};

// Modal backdrop
export const backdrop = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 }
};

// Modal content
export const modalContent = {
  initial: { opacity: 0, scale: 0.95, y: 20 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.95, y: 20 },
  transition: { type: 'spring', damping: 25, stiffness: 300 }
};
```

---

## 🖼️ Iconography

### Icon Style
- **Style**: Outline/Linear for UI, Filled for emphasis
- **Stroke Width**: 1.5px
- **Size**: 16px (sm), 20px (md), 24px (lg)
- **Library**: Lucide Icons (recommended) or Heroicons

### Common Icons

| Function | Icon Name |
|----------|-----------|
| Cart | `ShoppingBag` |
| Search | `Search` |
| User | `User` |
| Heart/Wishlist | `Heart` |
| Menu | `Menu` |
| Close | `X` |
| Check | `Check` |
| Plus | `Plus` |
| Minus | `Minus` |
| Arrow | `ChevronRight` |
| Filter | `SlidersHorizontal` |
| Trash | `Trash2` |

---

## 🌍 Internationalization

### Language Toggle

```tsx
<button className="
  flex items-center gap-2
  px-3 py-1.5
  text-sm font-medium text-charcoal-700
  hover:text-charcoal-950
  transition-colors
">
  <GlobeIcon className="w-4 h-4" />
  <span>TR</span>
  <ChevronDownIcon className="w-3 h-3" />
</button>
```

### Text Direction
- Both Turkish and English are LTR
- Use semantic HTML for proper structure
- Ensure font supports Turkish special characters (ş, ğ, ü, ö, ç, ı)

---

## ♿ Accessibility

### Focus States

```css
/* Custom focus ring */
.focus-ring {
  @apply focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:ring-offset-2;
}
```

### ARIA Labels

```tsx
// Icon-only button
<button 
  aria-label="Add to wishlist"
  className="icon-button"
>
  <HeartIcon />
</button>

// Loading state
<button 
  disabled 
  aria-busy="true"
  aria-label="Adding to cart..."
>
  <Spinner /> Adding...
</button>
```

### Color Contrast
All text meets WCAG 2.1 AA standards:
- Normal text: 4.5:1 minimum contrast ratio
- Large text (24px+): 3:1 minimum contrast ratio
- Interactive elements: Clear visual feedback

---

## 📄 Page Templates

### Homepage Layout

```
┌─────────────────────────────────────────────────────────────────┐
│                         HEADER                                   │
│  Logo    Navigation           Search  Lang  Account  Cart       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│                     HERO SECTION                                 │
│          [Full-width image/video with overlay text]             │
│                   "Design Your Story"                            │
│                 [Primary CTA Button]                             │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│                   BUILDER HIGHLIGHT                              │
│          [Interactive preview + 3 step explanation]             │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│                 FEATURED PRODUCTS                                │
│    [Product Card] [Product Card] [Product Card] [Product Card]  │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│                    CATEGORIES                                    │
│      [Necklaces]    [Bracelets]    [Anklets]    [Sets]         │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│                   BRAND STORY                                    │
│         [Image + Text about Zens craftsmanship]                 │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│                   TESTIMONIALS                                   │
│            [Customer review carousel]                            │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                        FOOTER                                    │
│   About  Contact  FAQ  Shipping  Returns  Privacy  Terms        │
│                     Social Links                                 │
│              Newsletter Signup                                   │
│                   © 2024 Zens                                   │
└─────────────────────────────────────────────────────────────────┘
```

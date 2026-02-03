# Zens Aksesuar - Testing Strategy

## 🎯 Testing Philosophy

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              TESTING PYRAMID                                     │
└─────────────────────────────────────────────────────────────────────────────────┘

                            ┌───────────────┐
                            │     E2E       │  ~10% - Critical user journeys
                            │   (Playwright)│  
                            └───────┬───────┘
                                    │
                        ┌───────────┴───────────┐
                        │    Integration Tests   │  ~30% - API & DB interactions
                        │       (Vitest)         │
                        └───────────┬───────────┘
                                    │
                ┌───────────────────┴───────────────────┐
                │           Unit Tests                   │  ~60% - Business logic
                │            (Vitest)                    │
                └───────────────────────────────────────┘


Coverage Targets:
  • Overall: > 80%
  • Business Logic: > 95%
  • API Routes: > 90%
  • UI Components: > 70%
```

---

## 🛠️ Testing Stack

| Tool | Purpose |
|------|---------|
| **Vitest** | Unit & Integration testing (fast, ESM-first) |
| **Testing Library** | Component testing |
| **Playwright** | End-to-end testing |
| **MSW** | API mocking |
| **Faker.js** | Test data generation |
| **mongodb-memory-server** | In-memory MongoDB for testing |

---

## 📁 Test File Structure

```
tests/
├── unit/                           # Unit tests
│   ├── lib/                        # Library function tests
│   │   ├── compatibility.test.ts
│   │   ├── pricing.test.ts
│   │   └── validation.test.ts
│   ├── hooks/                      # Custom hooks tests
│   │   ├── use-cart.test.ts
│   │   └── use-builder.test.ts
│   └── utils/                      # Utility function tests
│       ├── formatters.test.ts
│       └── helpers.test.ts
│
├── integration/                    # Integration tests
│   ├── api/                        # API route tests
│   │   ├── products.test.ts
│   │   ├── cart.test.ts
│   │   ├── orders.test.ts
│   │   └── auth.test.ts
│   ├── services/                   # Service layer tests
│   │   ├── product-service.test.ts
│   │   ├── order-service.test.ts
│   │   └── payment-service.test.ts
│   └── database/                   # Database operation tests
│       ├── product-queries.test.ts
│       └── order-queries.test.ts
│
├── components/                     # Component tests
│   ├── ui/                         # UI component tests
│   │   ├── Button.test.tsx
│   │   └── ProductCard.test.tsx
│   ├── features/                   # Feature component tests
│   │   ├── JewelryBuilder.test.tsx
│   │   ├── Cart.test.tsx
│   │   └── Checkout.test.tsx
│   └── layouts/                    # Layout tests
│       └── Header.test.tsx
│
├── e2e/                            # End-to-end tests
│   ├── auth.spec.ts
│   ├── shopping-flow.spec.ts
│   ├── builder-flow.spec.ts
│   ├── checkout-flow.spec.ts
│   └── admin/
│       ├── products.spec.ts
│       └── orders.spec.ts
│
├── fixtures/                       # Test fixtures
│   ├── products.ts
│   ├── users.ts
│   └── orders.ts
│
├── mocks/                          # MSW handlers
│   ├── handlers/
│   │   ├── products.ts
│   │   ├── cart.ts
│   │   └── auth.ts
│   └── server.ts
│
└── utils/                          # Test utilities
    ├── render.tsx                  # Custom render with providers
    ├── db.ts                       # Database test helpers
    └── factories.ts                # Data factories
```

---

## ⚙️ Configuration

### Vitest Configuration

```typescript
// vitest.config.ts

import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.{test,spec}.{ts,tsx}'],
    exclude: ['tests/e2e/**/*'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.d.ts',
        'src/**/*.stories.tsx',
        'src/**/types.ts',
      ],
      thresholds: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80,
        },
      },
    },
    testTimeout: 10000,
    hookTimeout: 10000,
  },
});
```

### Test Setup

```typescript
// tests/setup.ts

import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeAll, afterAll, vi } from 'vitest';
import { server } from './mocks/server';

// MSW Setup
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.close());

// Global mocks
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => '/tr',
  useParams: () => ({ locale: 'tr' }),
  useSearchParams: () => new URLSearchParams(),
}));

// Mock environment variables
vi.stubEnv('DATABASE_URL', 'postgresql://test:test@localhost:5432/test');
vi.stubEnv('NEXTAUTH_SECRET', 'test-secret');
```

### Playwright Configuration

```typescript
// playwright.config.ts

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html', { open: 'never' }],
    ['github'],
  ],
  
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    // Desktop browsers
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    
    // Mobile browsers
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
  ],

  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
```

---

## 🧪 Unit Test Examples

### Compatibility Engine Tests

```typescript
// tests/unit/lib/compatibility.test.ts

import { describe, it, expect } from 'vitest';
import { 
  checkCompatibility, 
  getCompatibleComponents,
  validateComposition 
} from '@/lib/compatibility';
import { mockProducts, mockCompatibilityRules } from '../../fixtures/products';

describe('Compatibility Engine', () => {
  describe('checkCompatibility', () => {
    it('should return true for compatible components', () => {
      const baseProduct = mockProducts.goldRingBand;
      const component = mockProducts.diamondRingHead;
      
      const result = checkCompatibility(
        baseProduct,
        component,
        mockCompatibilityRules
      );
      
      expect(result.compatible).toBe(true);
      expect(result.reason).toBeNull();
    });
    
    it('should return false for incompatible materials', () => {
      const baseProduct = mockProducts.silverRingBand;
      const component = mockProducts.goldRingHead;
      
      const result = checkCompatibility(
        baseProduct,
        component,
        mockCompatibilityRules
      );
      
      expect(result.compatible).toBe(false);
      expect(result.reason).toContain('material');
    });
    
    it('should return false for incompatible sizes', () => {
      const baseProduct = mockProducts.smallRingBand;
      const component = mockProducts.largeRingHead;
      
      const result = checkCompatibility(
        baseProduct,
        component,
        mockCompatibilityRules
      );
      
      expect(result.compatible).toBe(false);
      expect(result.reason).toContain('size');
    });
    
    it('should handle conditional rules', () => {
      const baseProduct = mockProducts.platinumBand;
      const component = mockProducts.vintageHead;
      
      const result = checkCompatibility(
        baseProduct,
        component,
        mockCompatibilityRules
      );
      
      expect(result.compatible).toBe(true);
      expect(result.warning).toBe('Special care required');
    });
  });

  describe('getCompatibleComponents', () => {
    it('should return all compatible components for a base', () => {
      const baseProduct = mockProducts.goldRingBand;
      
      const compatibles = getCompatibleComponents(
        baseProduct,
        mockProducts.allComponents,
        mockCompatibilityRules
      );
      
      expect(compatibles).toHaveLength(5);
      expect(compatibles.every(c => c.compatible)).toBe(true);
    });
    
    it('should return empty array for components with no matches', () => {
      const baseProduct = mockProducts.discontinuedBand;
      
      const compatibles = getCompatibleComponents(
        baseProduct,
        mockProducts.allComponents,
        mockCompatibilityRules
      );
      
      expect(compatibles).toHaveLength(0);
    });
  });

  describe('validateComposition', () => {
    it('should validate a complete composition', () => {
      const composition = {
        base: mockProducts.goldRingBand,
        components: [mockProducts.diamondRingHead],
      };
      
      const result = validateComposition(composition, mockCompatibilityRules);
      
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    it('should return errors for invalid composition', () => {
      const composition = {
        base: mockProducts.silverRingBand,
        components: [
          mockProducts.goldRingHead, // Incompatible
          mockProducts.platinumCharm, // Wrong type
        ],
      };
      
      const result = validateComposition(composition, mockCompatibilityRules);
      
      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(2);
    });
  });
});
```

### Pricing Tests

```typescript
// tests/unit/lib/pricing.test.ts

import { describe, it, expect } from 'vitest';
import { 
  calculateCompositionPrice,
  applyDiscount,
  formatPrice 
} from '@/lib/pricing';

describe('Pricing', () => {
  describe('calculateCompositionPrice', () => {
    it('should sum base and component prices', () => {
      const composition = {
        base: { price: 500 },
        components: [
          { price: 200 },
          { price: 150 },
        ],
      };
      
      const total = calculateCompositionPrice(composition);
      
      expect(total).toBe(850);
    });
    
    it('should handle empty components', () => {
      const composition = {
        base: { price: 500 },
        components: [],
      };
      
      const total = calculateCompositionPrice(composition);
      
      expect(total).toBe(500);
    });
    
    it('should handle decimal prices correctly', () => {
      const composition = {
        base: { price: 499.99 },
        components: [{ price: 199.99 }],
      };
      
      const total = calculateCompositionPrice(composition);
      
      expect(total).toBe(699.98);
    });
  });

  describe('applyDiscount', () => {
    it('should apply percentage discount', () => {
      const price = 1000;
      const discount = { type: 'percentage', value: 10 };
      
      const result = applyDiscount(price, discount);
      
      expect(result).toBe(900);
    });
    
    it('should apply fixed discount', () => {
      const price = 1000;
      const discount = { type: 'fixed', value: 150 };
      
      const result = applyDiscount(price, discount);
      
      expect(result).toBe(850);
    });
    
    it('should not go below zero', () => {
      const price = 100;
      const discount = { type: 'fixed', value: 150 };
      
      const result = applyDiscount(price, discount);
      
      expect(result).toBe(0);
    });
  });
});
```

---

## 🔗 Integration Test Examples

### API Route Tests

```typescript
// tests/integration/api/products.test.ts

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createMocks } from 'node-mocks-http';
import { Product } from '@/models';
import { GET } from '@/app/api/products/route';
import { seedProducts, cleanupProducts } from '../../utils/db';

describe('Products API', () => {
  beforeEach(async () => {
    await seedProducts();
  });
  
  afterEach(async () => {
    await cleanupProducts();
  });

  describe('GET /api/products', () => {
    it('should return paginated products', async () => {
      const { req } = createMocks({
        method: 'GET',
        url: '/api/products?page=1&limit=10',
      });
      
      const response = await GET(req);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.products).toHaveLength(10);
      expect(data.pagination).toMatchObject({
        page: 1,
        limit: 10,
        total: expect.any(Number),
      });
    });
    
    it('should filter by category', async () => {
      const { req } = createMocks({
        method: 'GET',
        url: '/api/products?category=ring-bands',
      });
      
      const response = await GET(req);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.products.every(p => p.category.slug === 'ring-bands')).toBe(true);
    });
    
    it('should filter by price range', async () => {
      const { req } = createMocks({
        method: 'GET',
        url: '/api/products?minPrice=100&maxPrice=500',
      });
      
      const response = await GET(req);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.products.every(p => p.price >= 100 && p.price <= 500)).toBe(true);
    });
    
    it('should return translated content based on locale', async () => {
      const { req: reqTr } = createMocks({
        method: 'GET',
        url: '/api/products',
        headers: { 'Accept-Language': 'tr' },
      });
      
      const { req: reqEn } = createMocks({
        method: 'GET',
        url: '/api/products',
        headers: { 'Accept-Language': 'en' },
      });
      
      const [resTr, resEn] = await Promise.all([GET(reqTr), GET(reqEn)]);
      const [dataTr, dataEn] = await Promise.all([resTr.json(), resEn.json()]);
      
      // Same product, different names
      expect(dataTr.products[0].id).toBe(dataEn.products[0].id);
      expect(dataTr.products[0].name).not.toBe(dataEn.products[0].name);
    });
  });
});
```

### Cart Service Tests

```typescript
// tests/integration/services/cart-service.test.ts

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CartService } from '@/services/cart';
import { Product } from '@/models';
import { redis } from '@/lib/redis';
import { seedProducts, cleanupProducts } from '../../utils/db';

describe('CartService', () => {
  let cartService: CartService;
  const userId = 'test-user-123';
  const guestId = 'guest-456';

  beforeEach(async () => {
    await seedProducts();
    cartService = new CartService();
  });

  afterEach(async () => {
    await cleanupProducts();
    await redis.del(`cart:${userId}`);
    await redis.del(`cart:guest:${guestId}`);
  });

  describe('addItem', () => {
    it('should add item to authenticated user cart', async () => {
      const product = await Product.findOne();
      
      await cartService.addItem(userId, {
        productId: product!._id.toString(),
        quantity: 2,
      });
      
      const cart = await cartService.getCart(userId);
      
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].productId).toBe(product!.id);
      expect(cart.items[0].quantity).toBe(2);
    });
    
    it('should add item to guest cart in Redis', async () => {
      const product = await Product.findOne();
      
      await cartService.addItemGuest(guestId, {
        productId: product!.id,
        quantity: 1,
      });
      
      const cart = await cartService.getGuestCart(guestId);
      
      expect(cart.items).toHaveLength(1);
    });
    
    it('should increment quantity for existing item', async () => {
      const product = await Product.findOne();
      
      await cartService.addItem(userId, { productId: product!.id, quantity: 1 });
      await cartService.addItem(userId, { productId: product!.id, quantity: 2 });
      
      const cart = await cartService.getCart(userId);
      
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].quantity).toBe(3);
    });
    
    it('should add composition to cart', async () => {
      const base = await Product.findOne({ type: 'BASE' });
      const component = await Product.findOne({ type: 'COMPONENT' });
      
      await cartService.addComposition(userId, {
        baseId: base!.id,
        componentIds: [component!.id],
      });
      
      const cart = await cartService.getCart(userId);
      
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0].type).toBe('COMPOSITION');
      expect(cart.items[0].composition).toBeDefined();
    });
    
    it('should validate stock before adding', async () => {
      const product = await Product.findOne();
      
      // Set low stock
      await ProductVariant.updateMany(
        { productId: product!.id },
        { stock: 1 }
      );
      
      await expect(
        cartService.addItem(userId, { productId: product!.id, quantity: 5 })
      ).rejects.toThrow('Insufficient stock');
    });
  });

  describe('mergeGuestCart', () => {
    it('should merge guest cart into user cart on login', async () => {
      const products = await Product.find().limit(2);
      
      // Add to guest cart
      await cartService.addItemGuest(guestId, { 
        productId: products[0].id, 
        quantity: 1 
      });
      
      // Add different item to user cart
      await cartService.addItem(userId, { 
        productId: products[1].id, 
        quantity: 1 
      });
      
      // Merge
      await cartService.mergeGuestCart(guestId, userId);
      
      const cart = await cartService.getCart(userId);
      
      expect(cart.items).toHaveLength(2);
      
      // Guest cart should be deleted
      const guestCart = await cartService.getGuestCart(guestId);
      expect(guestCart.items).toHaveLength(0);
    });
  });
});
```

---

## 🖥️ Component Test Examples

### Jewelry Builder Tests

```typescript
// tests/components/features/JewelryBuilder.test.tsx

import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { JewelryBuilder } from '@/components/features/jewelry-builder';
import { TestProviders } from '../../utils/render';
import { mockProducts } from '../../fixtures/products';

describe('JewelryBuilder', () => {
  const renderBuilder = () => {
    return render(
      <TestProviders>
        <JewelryBuilder />
      </TestProviders>
    );
  };

  it('should render jewelry type selection initially', () => {
    renderBuilder();
    
    expect(screen.getByText('Takı Türünü Seçin')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /yüzük/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /kolye/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /bileklik/i })).toBeInTheDocument();
  });

  it('should show base products after selecting type', async () => {
    const user = userEvent.setup();
    renderBuilder();
    
    await user.click(screen.getByRole('button', { name: /yüzük/i }));
    
    await waitFor(() => {
      expect(screen.getByText('Taban Seçin')).toBeInTheDocument();
    });
    
    expect(screen.getAllByTestId('product-card')).toHaveLength(3);
  });

  it('should update preview when base is selected', async () => {
    const user = userEvent.setup();
    renderBuilder();
    
    await user.click(screen.getByRole('button', { name: /yüzük/i }));
    
    await waitFor(() => {
      expect(screen.getByTestId('product-card')).toBeInTheDocument();
    });
    
    await user.click(screen.getAllByTestId('product-card')[0]);
    
    expect(screen.getByTestId('builder-preview')).toBeInTheDocument();
    expect(screen.getByTestId('preview-canvas')).toHaveAttribute('data-product');
  });

  it('should filter components by compatibility', async () => {
    const user = userEvent.setup();
    renderBuilder();
    
    // Select type and base
    await user.click(screen.getByRole('button', { name: /yüzük/i }));
    await waitFor(() => screen.getByTestId('product-card'));
    await user.click(screen.getAllByTestId('product-card')[0]);
    
    // Move to component selection
    await user.click(screen.getByRole('button', { name: /ileri/i }));
    
    await waitFor(() => {
      expect(screen.getByText('Parça Ekleyin')).toBeInTheDocument();
    });
    
    // All displayed components should be compatible
    const components = screen.getAllByTestId('component-card');
    components.forEach(component => {
      expect(component).not.toHaveAttribute('data-incompatible', 'true');
    });
  });

  it('should calculate total price correctly', async () => {
    const user = userEvent.setup();
    renderBuilder();
    
    // Complete selection flow
    await user.click(screen.getByRole('button', { name: /yüzük/i }));
    await waitFor(() => screen.getByTestId('product-card'));
    await user.click(screen.getAllByTestId('product-card')[0]); // Base: 500₺
    await user.click(screen.getByRole('button', { name: /ileri/i }));
    await waitFor(() => screen.getByTestId('component-card'));
    await user.click(screen.getAllByTestId('component-card')[0]); // Component: 200₺
    
    expect(screen.getByTestId('total-price')).toHaveTextContent('₺700');
  });

  it('should add composition to cart', async () => {
    const user = userEvent.setup();
    const addToCartMock = vi.fn();
    
    render(
      <TestProviders addToCart={addToCartMock}>
        <JewelryBuilder />
      </TestProviders>
    );
    
    // Complete flow and add to cart
    // ... selection steps
    
    await user.click(screen.getByRole('button', { name: /sepete ekle/i }));
    
    expect(addToCartMock).toHaveBeenCalledWith({
      type: 'COMPOSITION',
      baseId: expect.any(String),
      componentIds: expect.any(Array),
    });
  });
});
```

### Product Card Tests

```typescript
// tests/components/ui/ProductCard.test.tsx

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductCard } from '@/components/ui/product-card';
import { mockProducts } from '../../fixtures/products';

describe('ProductCard', () => {
  const product = mockProducts.goldRingBand;

  it('should render product information', () => {
    render(<ProductCard product={product} />);
    
    expect(screen.getByText(product.name)).toBeInTheDocument();
    expect(screen.getByText('₺500,00')).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAttribute('alt', product.name);
  });

  it('should show sale badge when discounted', () => {
    const discountedProduct = {
      ...product,
      compareAtPrice: 700,
    };
    
    render(<ProductCard product={discountedProduct} />);
    
    expect(screen.getByText('-29%')).toBeInTheDocument();
    expect(screen.getByText('₺700,00')).toHaveClass('line-through');
  });

  it('should show out of stock state', () => {
    const outOfStockProduct = {
      ...product,
      inStock: false,
    };
    
    render(<ProductCard product={outOfStockProduct} />);
    
    expect(screen.getByText('Stokta Yok')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveClass('opacity-50');
  });

  it('should handle quick add to cart', async () => {
    const user = userEvent.setup();
    const onQuickAdd = vi.fn();
    
    render(<ProductCard product={product} onQuickAdd={onQuickAdd} />);
    
    await user.hover(screen.getByTestId('product-card'));
    await user.click(screen.getByRole('button', { name: /hızlı ekle/i }));
    
    expect(onQuickAdd).toHaveBeenCalledWith(product.id);
  });

  it('should navigate to product page on click', async () => {
    const user = userEvent.setup();
    
    render(<ProductCard product={product} />);
    
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', `/tr/urun/${product.slug}`);
  });
});
```

---

## 🌐 E2E Test Examples

### Complete Shopping Flow

```typescript
// tests/e2e/shopping-flow.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Shopping Flow', () => {
  test('complete purchase flow as guest', async ({ page }) => {
    // Navigate to products
    await page.goto('/tr/urunler');
    
    // Select a product
    await page.click('[data-testid="product-card"]:first-child');
    
    // Select variant and add to cart
    await page.selectOption('[data-testid="size-select"]', '17');
    await page.click('[data-testid="add-to-cart"]');
    
    // Verify cart updated
    await expect(page.locator('[data-testid="cart-count"]')).toHaveText('1');
    
    // Go to cart
    await page.click('[data-testid="cart-icon"]');
    await expect(page).toHaveURL('/tr/sepet');
    
    // Verify product in cart
    await expect(page.locator('[data-testid="cart-item"]')).toHaveCount(1);
    
    // Proceed to checkout
    await page.click('[data-testid="checkout-button"]');
    await expect(page).toHaveURL('/tr/odeme');
    
    // Fill shipping information
    await page.fill('[name="firstName"]', 'Test');
    await page.fill('[name="lastName"]', 'User');
    await page.fill('[name="email"]', 'test@example.com');
    await page.fill('[name="phone"]', '5551234567');
    await page.fill('[name="address"]', 'Test Mahallesi, Test Sokak No:1');
    await page.fill('[name="city"]', 'İstanbul');
    await page.fill('[name="district"]', 'Kadıköy');
    await page.fill('[name="postalCode"]', '34700');
    
    // Select shipping method
    await page.click('[data-testid="shipping-standard"]');
    
    // Proceed to payment
    await page.click('[data-testid="continue-to-payment"]');
    
    // Fill payment (Albaraka test card)
    await page.fill('[name="cardNumber"]', '5528790000000008');
    await page.fill('[name="expiry"]', '12/30');
    await page.fill('[name="cvv"]', '123');
    await page.fill('[name="cardHolder"]', 'TEST USER');
    
    // Complete order
    await page.click('[data-testid="place-order"]');
    
    // Verify success
    await expect(page).toHaveURL(/\/siparis-onay/);
    await expect(page.locator('[data-testid="order-number"]')).toBeVisible();
    await expect(page.locator('text=Siparişiniz alındı')).toBeVisible();
  });

  test('should apply discount code', async ({ page }) => {
    // Add product to cart
    await page.goto('/tr/urunler');
    await page.click('[data-testid="product-card"]:first-child');
    await page.click('[data-testid="add-to-cart"]');
    
    // Go to cart
    await page.click('[data-testid="cart-icon"]');
    
    // Apply discount code
    await page.fill('[data-testid="discount-input"]', 'WELCOME10');
    await page.click('[data-testid="apply-discount"]');
    
    // Verify discount applied
    await expect(page.locator('[data-testid="discount-row"]')).toBeVisible();
    await expect(page.locator('[data-testid="discount-amount"]')).toContainText('-');
  });
});
```

### Builder Flow

```typescript
// tests/e2e/builder-flow.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Jewelry Builder', () => {
  test('create custom ring composition', async ({ page }) => {
    await page.goto('/tr/tasarla');
    
    // Step 1: Select jewelry type
    await expect(page.locator('h1')).toContainText('Takı Tasarla');
    await page.click('button:has-text("Yüzük")');
    
    // Step 2: Select base
    await expect(page.locator('[data-testid="step-indicator"]')).toContainText('2');
    await page.click('[data-testid="product-card"]:first-child');
    
    // Verify preview updated
    await expect(page.locator('[data-testid="builder-preview"]')).toBeVisible();
    
    // Step 3: Select components
    await page.click('button:has-text("İleri")');
    await expect(page.locator('[data-testid="step-indicator"]')).toContainText('3');
    
    // Add a component
    await page.click('[data-testid="component-card"]:first-child');
    
    // Verify component added
    await expect(page.locator('[data-testid="selected-components"]')).toContainText('1');
    
    // Step 4: Review
    await page.click('button:has-text("İleri")');
    
    // Verify summary
    await expect(page.locator('[data-testid="composition-summary"]')).toBeVisible();
    await expect(page.locator('[data-testid="total-price"]')).toBeVisible();
    
    // Add to cart
    await page.click('button:has-text("Sepete Ekle")');
    
    // Verify added
    await expect(page.locator('[data-testid="cart-count"]')).toHaveText('1');
  });

  test('should prevent incompatible selections', async ({ page }) => {
    await page.goto('/tr/tasarla');
    
    // Select type and specific base
    await page.click('button:has-text("Yüzük")');
    await page.click('[data-testid="product-card"][data-material="silver"]');
    
    // Go to components
    await page.click('button:has-text("İleri")');
    
    // Try to click incompatible component
    const incompatibleComponent = page.locator(
      '[data-testid="component-card"][data-material="gold"]'
    );
    
    // Should be disabled or show warning
    await expect(incompatibleComponent).toHaveAttribute('aria-disabled', 'true');
    
    // Click anyway
    await incompatibleComponent.click({ force: true });
    
    // Should show error message
    await expect(page.locator('[data-testid="compatibility-error"]')).toBeVisible();
  });
});
```

### Authentication Tests

```typescript
// tests/e2e/auth.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('user can register', async ({ page }) => {
    await page.goto('/tr/kayit');
    
    await page.fill('[name="firstName"]', 'Test');
    await page.fill('[name="lastName"]', 'User');
    await page.fill('[name="email"]', `test-${Date.now()}@example.com`);
    await page.fill('[name="password"]', 'SecurePass123!');
    await page.fill('[name="confirmPassword"]', 'SecurePass123!');
    await page.check('[name="acceptTerms"]');
    
    await page.click('button[type="submit"]');
    
    // Should redirect to account or show success
    await expect(page).toHaveURL('/tr/hesabim');
    await expect(page.locator('text=Hoş geldiniz')).toBeVisible();
  });

  test('user can login', async ({ page }) => {
    await page.goto('/tr/giris');
    
    await page.fill('[name="email"]', 'existing@example.com');
    await page.fill('[name="password"]', 'TestPass123!');
    
    await page.click('button[type="submit"]');
    
    await expect(page).toHaveURL('/tr/hesabim');
  });

  test('shows error for invalid credentials', async ({ page }) => {
    await page.goto('/tr/giris');
    
    await page.fill('[name="email"]', 'wrong@example.com');
    await page.fill('[name="password"]', 'wrongpassword');
    
    await page.click('button[type="submit"]');
    
    await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="error-message"]'))
      .toContainText('E-posta veya şifre hatalı');
  });
});
```

---

## 🏭 Test Utilities

### Custom Render with Providers

```typescript
// tests/utils/render.tsx

import { ReactNode } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CartProvider } from '@/contexts/cart-context';
import { AuthProvider } from '@/contexts/auth-context';

interface TestProvidersProps {
  children: ReactNode;
  addToCart?: () => void;
}

export function TestProviders({ children, addToCart }: TestProvidersProps) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CartProvider addToCartOverride={addToCart}>
          {children}
        </CartProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export function renderWithProviders(
  ui: ReactNode,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  return render(ui, { wrapper: TestProviders, ...options });
}
```

### Database Test Helpers

```typescript
// tests/utils/db.ts

import { Category, Product, User, Order, OrderItem, CartItem } from '@/lib/mongoose/models';
import { productFactory, userFactory, orderFactory } from './factories';

export async function seedProducts() {
  const category = await Category.create({
    slug: 'ring-bands',
    translations: [
      { locale: 'tr', name: 'Yüzük Bantları' },
      { locale: 'en', name: 'Ring Bands' },
    ],
  });

  const products = await Promise.all(
    Array.from({ length: 10 }, () =>
      Product.create({
        ...productFactory.build(),
        categoryId: category._id,
      })
    )
  );

  return { category, products };
}

export async function cleanupProducts() {
  await Product.deleteMany({});
  await Category.deleteMany({});
}

export async function createTestUser() {
  return User.create(userFactory.build());
}

export async function cleanupTestData() {
  await OrderItem.deleteMany({});
  await Order.deleteMany({});
  await CartItem.deleteMany({});
  await Product.deleteMany({});
  await Category.deleteMany({});
  await User.deleteMany({});
}
```

### Data Factories

```typescript
// tests/utils/factories.ts

import { faker } from '@faker-js/faker';

export const productFactory = {
  build: (overrides = {}) => ({
    slug: faker.helpers.slugify(faker.commerce.productName()),
    sku: faker.string.alphanumeric(8).toUpperCase(),
    type: 'BASE',
    status: 'ACTIVE',
    price: faker.number.float({ min: 100, max: 1000, precision: 0.01 }),
    translations: {
      create: [
        {
          locale: 'tr',
          name: faker.commerce.productName(),
          description: faker.commerce.productDescription(),
        },
        {
          locale: 'en',
          name: faker.commerce.productName(),
          description: faker.commerce.productDescription(),
        },
      ],
    },
    variants: {
      create: [
        {
          sku: faker.string.alphanumeric(10).toUpperCase(),
          stock: faker.number.int({ min: 0, max: 100 }),
          attributes: { size: '17', material: 'gold' },
        },
      ],
    },
    ...overrides,
  }),
};

export const userFactory = {
  build: (overrides = {}) => ({
    email: faker.internet.email(),
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    passwordHash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.EK15nKZqHqPRfi', // "password123"
    role: 'CUSTOMER',
    ...overrides,
  }),
};
```

---

## 📊 NPM Scripts

```json
// package.json

{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest run --coverage",
    "test:watch": "vitest --watch",
    "e2e": "playwright test",
    "e2e:ui": "playwright test --ui",
    "e2e:headed": "playwright test --headed",
    "e2e:debug": "playwright test --debug",
    "test:all": "pnpm test:run && pnpm e2e"
  }
}
```

---

## 🔄 CI Integration

```yaml
# .github/workflows/test.yml

name: Tests

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  unit-integration:
    runs-on: ubuntu-latest
    services:
      mongodb:
        image: mongo:7
        ports:
          - 27017:27017
        options: >-
          --health-cmd "mongosh --eval 'db.runCommand(\"ping\").ok'"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
      
      - run: pnpm install
      - run: pnpm test:coverage
        env:
          MONGODB_URI: mongodb://localhost:27017/test
      
      - uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info

  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
      
      - run: pnpm install
      - run: pnpm playwright install --with-deps
      - run: pnpm e2e
        env:
          BASE_URL: ${{ secrets.PREVIEW_URL }}
      
      - uses: actions/upload-artifact@v3
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
```

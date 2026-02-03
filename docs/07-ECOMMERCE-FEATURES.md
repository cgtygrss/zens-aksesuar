# Zens Aksesuar - E-commerce Features

## 🛒 Shopping Cart

### Cart Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              CART SYSTEM                                             │
└─────────────────────────────────────────────────────────────────────────────────────┘

                    ┌─────────────────────────────────────┐
                    │         CART STORAGE                │
                    ├─────────────────────────────────────┤
                    │                                     │
                    │  Guest: Redis (sessionId key)       │
                    │  Logged in: MongoDB (userId)        │
                    │                                     │
                    │  Auto-merge on login                │
                    │  30-day expiry for guest carts      │
                    │                                     │
                    └─────────────────────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    ▼                               ▼
          ┌─────────────────────┐       ┌─────────────────────┐
          │   REGULAR ITEM      │       │   BUNDLE ITEM       │
          │                     │       │                     │
          │ • variantId         │       │ • variantId (main)  │
          │ • quantity          │       │ • quantity          │
          │ • price             │       │ • isBundle: true    │
          │                     │       │ • bundleData:       │
          │                     │       │   - parts[]         │
          │                     │       │   - previewImage    │
          │                     │       │   - totalPrice      │
          └─────────────────────┘       └─────────────────────┘
```

### Cart Features

1. **Persistent Cart**
   - Guest carts stored in Redis with 30-day expiry
   - Logged-in user carts stored in MongoDB
   - Auto-merge when guest logs in

2. **Stock Reservation**
   - Stock reserved when added to cart
   - Released after 30 minutes if abandoned
   - Final deduction on successful payment

3. **Bundle Support**
   - Custom jewelry builds saved as bundle items
   - Preview image generated and stored
   - Individual parts tracked for inventory

4. **Real-time Updates**
   - Price updates reflect current prices
   - Out-of-stock items highlighted
   - Quantity limits enforced

### Cart UI Component

```tsx
// components/cart/CartDrawer.tsx

'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '@/stores/cartStore';
import { formatPrice } from '@/lib/utils';

export function CartDrawer() {
  const { isOpen, close, items, subtotal, shipping, discount, total } = useCartStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 bg-charcoal-950/50 z-50"
          />
          
          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50"
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="font-display text-xl">Sepetiniz ({items.length})</h2>
                <button onClick={close} className="p-2 hover:bg-charcoal-100 rounded-full">
                  <XIcon className="w-5 h-5" />
                </button>
              </div>

              {/* Items */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {items.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingBagIcon className="w-12 h-12 mx-auto text-charcoal-300 mb-4" />
                    <p className="text-charcoal-500">Sepetiniz boş</p>
                    <button
                      onClick={close}
                      className="mt-4 text-gold-500 font-medium hover:text-gold-600"
                    >
                      Alışverişe Devam Et
                    </button>
                  </div>
                ) : (
                  items.map((item) => (
                    <CartItem key={item.id} item={item} />
                  ))
                )}
              </div>

              {/* Free Shipping Progress */}
              {subtotal < 500 && items.length > 0 && (
                <div className="px-4 py-3 bg-cream-100">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span>Ücretsiz kargoya</span>
                    <span className="font-medium">{formatPrice(500 - subtotal)} kaldı</span>
                  </div>
                  <div className="w-full h-2 bg-charcoal-200 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(subtotal / 500) * 100}%` }}
                      className="h-full bg-gold-400"
                    />
                  </div>
                </div>
              )}

              {/* Summary */}
              {items.length > 0 && (
                <div className="border-t p-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Ara Toplam</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>İndirim</span>
                      <span>-{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span>Kargo</span>
                    <span>{shipping === 0 ? 'Ücretsiz' : formatPrice(shipping)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-medium pt-2 border-t">
                    <span>Toplam</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                  
                  <Link
                    href="/checkout"
                    onClick={close}
                    className="block w-full bg-charcoal-950 text-white text-center py-3 rounded-full font-medium hover:bg-charcoal-800 transition-colors"
                  >
                    Ödemeye Geç
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
```

---

## 💳 Checkout Flow

### Checkout Steps

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              CHECKOUT FLOW                                           │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│    CART     │───►│  SHIPPING   │───►│   PAYMENT   │───►│ CONFIRMATION│
│             │    │   ADDRESS   │    │  (Albaraka) │    │             │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
      │                   │                  │                  │
      ▼                   ▼                  ▼                  ▼
 • Review items      • Enter address    • Secure form      • Order number
 • Apply coupon      • Save address     • 3D Secure        • Email sent
 • See totals        • Guest checkout   • Installments     • Continue shopping
```

### Checkout Page Component

```tsx
// app/(shop)/checkout/page.tsx

'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/trpc/client';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';
import { OrderSummary } from '@/components/checkout/OrderSummary';

export default function CheckoutPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [step, setStep] = useState<'info' | 'payment' | 'confirmation'>('info');
  const [checkoutData, setCheckoutData] = useState<any>(null);

  const { data: cart, isLoading } = api.cart.get.useQuery();
  const initCheckout = api.checkout.initialize.useMutation();

  // Redirect if cart is empty
  if (!isLoading && (!cart || cart.items.length === 0)) {
    router.push('/cart');
    return null;
  }

  const handleSubmitInfo = async (formData: any) => {
    try {
      const result = await initCheckout.mutateAsync(formData);
      setCheckoutData(result);
      setStep('payment');
    } catch (error) {
      // Handle error
    }
  };

  return (
    <div className="min-h-screen bg-cream-100">
      <div className="container mx-auto px-4 py-8">
        {/* Progress indicator */}
        <div className="flex items-center justify-center mb-8">
          <Step number={1} label="Bilgiler" active={step === 'info'} completed={step !== 'info'} />
          <div className="w-12 h-px bg-charcoal-300" />
          <Step number={2} label="Ödeme" active={step === 'payment'} completed={step === 'confirmation'} />
          <div className="w-12 h-px bg-charcoal-300" />
          <Step number={3} label="Onay" active={step === 'confirmation'} completed={false} />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2">
            {step === 'info' && (
              <CheckoutForm 
                onSubmit={handleSubmitInfo}
                isLoading={initCheckout.isPending}
                savedAddresses={session?.user ? [] : undefined}
              />
            )}
            
            {step === 'payment' && checkoutData && (
              <div className="bg-white rounded-2xl p-6 shadow-soft">
                <h2 className="font-display text-2xl mb-6">Ödeme</h2>
                {/* Albaraka Sanal POS checkout form */}
                <AlbarakaPaymentForm 
                  checkoutData={checkoutData}
                  className="albaraka-checkout-form"
                />
              </div>
            )}
            
            {step === 'confirmation' && (
              <OrderConfirmation orderNumber={checkoutData?.orderNumber} />
            )}
          </div>

          {/* Order summary sidebar */}
          <div className="lg:col-span-1">
            <OrderSummary cart={cart} />
          </div>
        </div>
      </div>
    </div>
  );
}
```

---

## 📦 Order Management

### Order Status Flow

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              ORDER STATUS FLOW                                       │
└─────────────────────────────────────────────────────────────────────────────────────┘

    PENDING ──────► CONFIRMED ──────► PROCESSING ──────► SHIPPED ──────► DELIVERED
       │                │                                    │
       │                │                                    │
       ▼                ▼                                    ▼
   CANCELLED         CANCELLED                           RETURNED
   (payment          (by admin                          (customer
    failed)          or customer)                        return)
                         │
                         ▼
                      REFUNDED
```

### Order Detail Component

```tsx
// components/orders/OrderDetail.tsx

import { formatPrice, formatDate } from '@/lib/utils';
import { OrderStatusBadge } from './OrderStatusBadge';
import { OrderTimeline } from './OrderTimeline';

interface OrderDetailProps {
  order: Order;
}

export function OrderDetail({ order }: OrderDetailProps) {
  return (
    <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
      {/* Header */}
      <div className="bg-cream-100 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-charcoal-500">Sipariş No</p>
          <p className="font-display text-xl">{order.orderNumber}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-charcoal-500">Sipariş Tarihi</p>
          <p>{formatDate(order.createdAt)}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="p-6 grid md:grid-cols-2 gap-8">
        {/* Items */}
        <div>
          <h3 className="font-medium text-lg mb-4">Ürünler</h3>
          <div className="space-y-4">
            {order.items.map((item) => (
              <div key={item.id} className="flex gap-4">
                <div className="w-20 h-20 bg-cream-100 rounded-lg overflow-hidden">
                  {item.isBundle ? (
                    <img src={item.bundleData?.previewImage} alt="Custom Jewelry" className="w-full h-full object-cover" />
                  ) : (
                    <img src={item.image} alt={item.productName} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{item.productName}</p>
                  {item.variantName && (
                    <p className="text-sm text-charcoal-500">{item.variantName}</p>
                  )}
                  {item.isBundle && (
                    <p className="text-sm text-gold-600">Özel Tasarım</p>
                  )}
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-sm text-charcoal-500">x{item.quantity}</span>
                    <span className="font-medium">{formatPrice(item.totalPrice)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Info */}
        <div className="space-y-6">
          {/* Shipping Address */}
          <div>
            <h3 className="font-medium text-lg mb-2">Teslimat Adresi</h3>
            <div className="text-sm text-charcoal-600">
              <p>{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.line1}</p>
              {order.shippingAddress.line2 && <p>{order.shippingAddress.line2}</p>}
              <p>{order.shippingAddress.district}, {order.shippingAddress.city}</p>
              <p>{order.shippingAddress.postalCode}</p>
              <p className="mt-1">{order.shippingAddress.phone}</p>
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <h3 className="font-medium text-lg mb-2">Sipariş Özeti</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-charcoal-500">Ara Toplam</span>
                <span>{formatPrice(order.subtotalTRY)}</span>
              </div>
              {order.discountTRY > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>İndirim</span>
                  <span>-{formatPrice(order.discountTRY)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-charcoal-500">Kargo</span>
                <span>{order.shippingTRY === 0 ? 'Ücretsiz' : formatPrice(order.shippingTRY)}</span>
              </div>
              <div className="flex justify-between font-medium text-base pt-2 border-t">
                <span>Toplam</span>
                <span>{formatPrice(order.totalTRY)}</span>
              </div>
            </div>
          </div>

          {/* Tracking */}
          {order.shipments?.[0] && (
            <div>
              <h3 className="font-medium text-lg mb-2">Kargo Takibi</h3>
              <div className="bg-cream-100 rounded-lg p-4">
                <p className="text-sm">
                  <span className="text-charcoal-500">Kargo Firması: </span>
                  {order.shipments[0].carrier}
                </p>
                <p className="text-sm mt-1">
                  <span className="text-charcoal-500">Takip No: </span>
                  <a
                    href={order.shipments[0].trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gold-600 hover:text-gold-700"
                  >
                    {order.shipments[0].trackingNumber}
                  </a>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Timeline */}
      <div className="border-t p-6">
        <h3 className="font-medium text-lg mb-4">Sipariş Durumu</h3>
        <OrderTimeline history={order.history} />
      </div>
    </div>
  );
}
```

---

## 🎫 Coupon System

### Coupon Types

| Type | Description | Example |
|------|-------------|---------|
| `PERCENTAGE` | Percentage discount off subtotal | 15% off |
| `FIXED_AMOUNT` | Fixed amount discount | ₺50 off |
| `FREE_SHIPPING` | Free shipping regardless of order value | Free shipping |

### Coupon Validation

```typescript
// services/coupon.ts

interface ValidateCouponResult {
  isValid: boolean;
  discount: number;
  message?: string;
}

export async function validateAndCalculateDiscount(
  coupon: Coupon,
  cart: CartWithItems
): Promise<ValidateCouponResult> {
  const now = new Date();
  const subtotal = calculateCartSubtotal(cart);

  // Check if active
  if (!coupon.isActive) {
    return { isValid: false, discount: 0, message: 'Bu kupon aktif değil' };
  }

  // Check date validity
  if (coupon.validFrom > now) {
    return { isValid: false, discount: 0, message: 'Bu kupon henüz geçerli değil' };
  }

  if (coupon.validUntil && coupon.validUntil < now) {
    return { isValid: false, discount: 0, message: 'Bu kupon süresi dolmuş' };
  }

  // Check usage limit
  if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
    return { isValid: false, discount: 0, message: 'Bu kupon kullanım limitine ulaşmış' };
  }

  // Check minimum order amount
  if (coupon.minimumOrderAmount && subtotal < Number(coupon.minimumOrderAmount)) {
    return {
      isValid: false,
      discount: 0,
      message: `Minimum sipariş tutarı: ${formatPrice(coupon.minimumOrderAmount)}`,
    };
  }

  // Calculate discount
  let discount = 0;

  switch (coupon.type) {
    case 'PERCENTAGE':
      discount = subtotal * (Number(coupon.value) / 100);
      break;
    case 'FIXED_AMOUNT':
      discount = Number(coupon.value);
      break;
    case 'FREE_SHIPPING':
      discount = cart.shipping || 0;
      break;
  }

  // Apply maximum discount cap
  if (coupon.maximumDiscount && discount > Number(coupon.maximumDiscount)) {
    discount = Number(coupon.maximumDiscount);
  }

  // Don't exceed subtotal
  if (discount > subtotal) {
    discount = subtotal;
  }

  return { isValid: true, discount };
}
```

---

## 🚚 Shipping Integration

### Supported Carriers

| Carrier | API | Features |
|---------|-----|----------|
| DHL | REST API | Create shipment, track, webhooks, international |

### Shipping Rates

```typescript
// services/shipping.ts

interface ShippingRate {
  carrier: string;
  name: string;
  price: number;
  estimatedDays: string;
}

export function calculateShippingRates(
  address: Address,
  items: CartItem[]
): ShippingRate[] {
  const totalWeight = items.reduce((sum, item) => {
    return sum + (item.variant.weight || 0) * item.quantity;
  }, 0);

  const subtotal = items.reduce((sum, item) => {
    if (item.isBundle) {
      return sum + (item.bundleData as any).totalPrice * item.quantity;
    }
    return sum + Number(item.variant.priceTRY) * item.quantity;
  }, 0);

  // Free shipping threshold
  if (subtotal >= 500) {
    return [
      {
        carrier: 'dhl',
        name: 'DHL Standard (Ücretsiz)',
        price: 0,
        estimatedDays: '2-4 iş günü',
      },
    ];
  }

  // Standard rates
  return [
    {
      carrier: 'dhl',
      name: 'DHL Standard',
      price: 29.90,
      estimatedDays: '2-4 iş günü',
    },
    {
      carrier: 'dhl_express',
      name: 'DHL Express',
      price: 49.90,
      estimatedDays: '1-2 iş günü',
    },
  ];
}
```

### Create Shipment

```typescript
// services/shipping/dhl.ts

import axios from 'axios';

const DHL_API_URL = process.env.DHL_API_URL!;
const DHL_API_KEY = process.env.DHL_API_KEY!;
const DHL_API_SECRET = process.env.DHL_API_SECRET!;
const DHL_ACCOUNT_NUMBER = process.env.DHL_ACCOUNT_NUMBER!;

interface CreateShipmentParams {
  orderId: string;
  orderNumber: string;
  recipient: {
    name: string;
    phone: string;
    address: string;
    city: string;
    district: string;
    postalCode: string;
    countryCode: string;
  };
  packages: {
    weight: number;
    dimensions: { length: number; width: number; height: number };
  }[];
}

export async function createDHLShipment(params: CreateShipmentParams) {
  const response = await axios.post(
    `${DHL_API_URL}/shipments`,
    {
      plannedShippingDateAndTime: new Date().toISOString(),
      pickup: { isRequested: false },
      productCode: 'N', // DHL Express Domestic
      accounts: [
        {
          typeCode: 'shipper',
          number: DHL_ACCOUNT_NUMBER,
        },
      ],
      customerDetails: {
        shipperDetails: {
          postalAddress: {
            postalCode: '34000',
            cityName: 'Istanbul',
            countryCode: 'TR',
            addressLine1: 'Zens Aksesuar',
          },
          contactInformation: {
            phone: '+90...',
            companyName: 'Zens Aksesuar',
            fullName: 'Zens Aksesuar',
          },
        },
        receiverDetails: {
          postalAddress: {
            postalCode: params.recipient.postalCode,
            cityName: params.recipient.city,
            countryCode: params.recipient.countryCode || 'TR',
            addressLine1: params.recipient.address,
          },
          contactInformation: {
            phone: params.recipient.phone,
            fullName: params.recipient.name,
          },
        },
      },
      content: {
        packages: params.packages.map((pkg, index) => ({
          weight: pkg.weight / 1000, // Convert grams to kg
          dimensions: pkg.dimensions,
          customerReferences: [{ value: params.orderNumber }],
        })),
        isCustomsDeclarable: false,
        description: 'Jewelry',
        incoterm: 'DDP',
        unitOfMeasurement: 'metric',
      },
    },
    {
      headers: {
        Authorization: `Basic ${Buffer.from(`${DHL_API_KEY}:${DHL_API_SECRET}`).toString('base64')}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const trackingNumber = response.data.shipmentTrackingNumber;
  
  return {
    trackingNumber,
    trackingUrl: `https://www.dhl.com/tr-tr/home/tracking/tracking-express.html?submit=1&tracking-id=${trackingNumber}`,
  };
}
```

---

## 📧 Email Notifications

### Email Templates

| Trigger | Template | Content |
|---------|----------|---------|
| Registration | Welcome | Welcome message, getting started |
| Order Confirmed | OrderConfirmation | Order details, estimated delivery |
| Order Shipped | ShippingNotification | Tracking info, delivery estimate |
| Order Delivered | DeliveryConfirmation | Review prompt, support info |
| Password Reset | PasswordReset | Reset link (1 hour expiry) |
| Cart Abandoned | CartReminder | Cart contents, discount offer |

### Email Service

```typescript
// services/email/index.ts

import { Resend } from 'resend';
import { OrderConfirmationEmail } from './templates/OrderConfirmation';
import { ShippingNotificationEmail } from './templates/ShippingNotification';
import { WelcomeEmail } from './templates/Welcome';

const resend = new Resend(process.env.RESEND_API_KEY);

export const emailService = {
  async sendWelcome(params: { to: string; name: string }) {
    await resend.emails.send({
      from: 'Zens Aksesuar <merhaba@zensaksesuar.com>',
      to: params.to,
      subject: 'Zens Ailesine Hoş Geldiniz! ✨',
      react: WelcomeEmail({ name: params.name }),
    });
  },

  async sendOrderConfirmation(params: {
    to: string;
    orderNumber: string;
    items: OrderItem[];
    total: number;
    shippingAddress: Address;
  }) {
    await resend.emails.send({
      from: 'Zens Aksesuar <siparisler@zensaksesuar.com>',
      to: params.to,
      subject: `Siparişiniz Alındı - #${params.orderNumber}`,
      react: OrderConfirmationEmail(params),
    });
  },

  async sendShippingNotification(params: {
    to: string;
    orderNumber: string;
    trackingNumber: string;
    trackingUrl: string;
    carrier: string;
    estimatedDelivery: Date;
  }) {
    await resend.emails.send({
      from: 'Zens Aksesuar <kargo@zensaksesuar.com>',
      to: params.to,
      subject: `Siparişiniz Kargoya Verildi - #${params.orderNumber}`,
      react: ShippingNotificationEmail(params),
    });
  },

  async sendPasswordReset(params: { to: string; resetUrl: string }) {
    await resend.emails.send({
      from: 'Zens Aksesuar <guvenlik@zensaksesuar.com>',
      to: params.to,
      subject: 'Şifre Sıfırlama Talebi',
      react: PasswordResetEmail(params),
    });
  },
};
```

### React Email Template Example

```tsx
// services/email/templates/OrderConfirmation.tsx

import {
  Body,
  Container,
  Column,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from '@react-email/components';
import { formatPrice } from '@/lib/utils';

interface OrderConfirmationEmailProps {
  orderNumber: string;
  items: OrderItem[];
  total: number;
  shippingAddress: Address;
}

export function OrderConfirmationEmail({
  orderNumber,
  items,
  total,
  shippingAddress,
}: OrderConfirmationEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Siparişiniz onaylandı - #{orderNumber}</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Logo */}
          <Section style={logoSection}>
            <Img
              src="https://zensaksesuar.com/logo.png"
              width="120"
              height="40"
              alt="Zens Aksesuar"
            />
          </Section>

          {/* Header */}
          <Heading style={heading}>
            Siparişiniz İçin Teşekkürler! 💎
          </Heading>
          
          <Text style={paragraph}>
            Sipariş numaranız: <strong>#{orderNumber}</strong>
          </Text>
          
          <Text style={paragraph}>
            Siparişinizi hazırlıyoruz. Kargoya verildiğinde size haber vereceğiz.
          </Text>

          <Hr style={hr} />

          {/* Items */}
          <Section>
            <Heading as="h2" style={subheading}>
              Sipariş Detayları
            </Heading>
            
            {items.map((item) => (
              <Row key={item.id} style={itemRow}>
                <Column style={itemImageColumn}>
                  <Img
                    src={item.image}
                    width="60"
                    height="60"
                    alt={item.productName}
                    style={itemImage}
                  />
                </Column>
                <Column style={itemDetailsColumn}>
                  <Text style={itemName}>{item.productName}</Text>
                  {item.variantName && (
                    <Text style={itemVariant}>{item.variantName}</Text>
                  )}
                  <Text style={itemQuantity}>Adet: {item.quantity}</Text>
                </Column>
                <Column style={itemPriceColumn}>
                  <Text style={itemPrice}>{formatPrice(item.totalPrice)}</Text>
                </Column>
              </Row>
            ))}
          </Section>

          <Hr style={hr} />

          {/* Total */}
          <Row>
            <Column style={{ textAlign: 'right' }}>
              <Text style={totalLabel}>Toplam:</Text>
            </Column>
            <Column style={{ textAlign: 'right', width: '100px' }}>
              <Text style={totalAmount}>{formatPrice(total)}</Text>
            </Column>
          </Row>

          <Hr style={hr} />

          {/* Shipping Address */}
          <Section>
            <Heading as="h2" style={subheading}>
              Teslimat Adresi
            </Heading>
            <Text style={addressText}>
              {shippingAddress.fullName}<br />
              {shippingAddress.line1}<br />
              {shippingAddress.line2 && <>{shippingAddress.line2}<br /></>}
              {shippingAddress.district}, {shippingAddress.city}<br />
              {shippingAddress.postalCode}
            </Text>
          </Section>

          {/* CTA */}
          <Section style={ctaSection}>
            <Link href={`https://zensaksesuar.com/account/orders/${orderNumber}`} style={ctaButton}>
              Siparişimi Görüntüle
            </Link>
          </Section>

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              Sorularınız için bize ulaşın: destek@zensaksesuar.com
            </Text>
            <Text style={footerText}>
              © 2024 Zens Aksesuar. Tüm hakları saklıdır.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const main = {
  backgroundColor: '#f5f5f0',
  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '40px auto',
  padding: '40px',
  borderRadius: '16px',
  maxWidth: '600px',
};

// ... more styles
```

---

## 🔍 Search & Filtering

### Search Implementation

```typescript
// Full-text search with MongoDB
const searchProducts = async (query: string) => {
  // Ensure text index exists on Product model
  // ProductSchema.index({ nameTr: 'text', descTr: 'text', sku: 'text', tags: 'text' });
  
  return Product.find({
    isActive: true,
    $or: [
      { $text: { $search: query } },
      { sku: { $regex: query, $options: 'i' } },
      { tags: query }
    ]
  })
  .select({ score: { $meta: 'textScore' } })
  .sort({ score: { $meta: 'textScore' } })
  .limit(20);
};

// Alternative with aggregation for more control
const searchProductsAdvanced = async (query: string) => {
  return Product.aggregate([
    {
      $match: {
        isActive: true,
        $or: [
          { $text: { $search: query } },
          { sku: { $regex: query, $options: 'i' } },
          { tags: query }
        ]
      }
    },
    {
      $addFields: {
        score: { $meta: 'textScore' }
      }
    },
    { $sort: { score: -1 } },
    { $limit: 20 }
  ]);
};
```

### Filter Component

```tsx
// components/products/ProductFilters.tsx

export function ProductFilters({
  categories,
  materials,
  priceRange,
  onFilterChange,
}: ProductFiltersProps) {
  const [filters, setFilters] = useState<Filters>({});

  return (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <h3 className="font-medium mb-3">Kategoriler</h3>
        <div className="space-y-2">
          {categories.map((category) => (
            <label key={category.id} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.categoryIds?.includes(category.id)}
                onChange={(e) => handleCategoryChange(category.id, e.target.checked)}
                className="checkbox"
              />
              <span className="text-sm">{category.nameTr}</span>
              <span className="text-xs text-charcoal-400">({category._count.products})</span>
            </label>
          ))}
        </div>
      </div>

      {/* Materials */}
      <div>
        <h3 className="font-medium mb-3">Malzeme</h3>
        <div className="flex flex-wrap gap-2">
          {materials.map((material) => (
            <button
              key={material.id}
              onClick={() => handleMaterialToggle(material.id)}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm border transition-colors',
                filters.materialIds?.includes(material.id)
                  ? 'bg-charcoal-950 text-white border-charcoal-950'
                  : 'bg-white text-charcoal-700 border-charcoal-200 hover:border-charcoal-400'
              )}
            >
              {material.nameTr}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="font-medium mb-3">Fiyat Aralığı</h3>
        <div className="px-2">
          <RangeSlider
            min={priceRange.min}
            max={priceRange.max}
            value={[filters.minPrice || priceRange.min, filters.maxPrice || priceRange.max]}
            onChange={([min, max]) => handlePriceChange(min, max)}
          />
          <div className="flex justify-between mt-2 text-sm text-charcoal-500">
            <span>{formatPrice(filters.minPrice || priceRange.min)}</span>
            <span>{formatPrice(filters.maxPrice || priceRange.max)}</span>
          </div>
        </div>
      </div>

      {/* Clear Filters */}
      {Object.keys(filters).length > 0 && (
        <button
          onClick={clearFilters}
          className="text-sm text-gold-600 hover:text-gold-700"
        >
          Filtreleri Temizle
        </button>
      )}
    </div>
  );
}
```

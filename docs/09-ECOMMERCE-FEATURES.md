# E-Commerce Features Implementation

## 🛒 Shopping Cart System

### Cart Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CART SYSTEM ARCHITECTURE                           │
└─────────────────────────────────────────────────────────────────────────────┘

                    ┌─────────────────┐
                    │  User Browser   │
                    │  (Zustand Store)│
                    └────────┬────────┘
                             │
                             ▼
              ┌──────────────────────────────┐
              │         CART MERGE           │
              │  Guest Cart → User Cart      │
              │  (On Login)                  │
              └──────────────────────────────┘
                             │
            ┌────────────────┼────────────────┐
            ▼                ▼                ▼
   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐
   │ Guest Cart  │   │ User Cart   │   │  Bundle     │
   │ (Session ID)│   │ (User ID)   │   │  Items      │
   │             │   │             │   │ (Builds)    │
   └─────────────┘   └─────────────┘   └─────────────┘
            │                │                │
            └────────────────┼────────────────┘
                             ▼
                    ┌─────────────────┐
                    │     Redis       │
                    │  (Fast Access)  │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │   PostgreSQL    │
                    │   (Persistent)  │
                    └─────────────────┘
```

### Cart Store (Frontend)

```typescript
// apps/web/stores/cartStore.ts

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
  id: string;
  productId: string;
  product: {
    name: string;
    price: number;
    image: string;
    slug: string;
  };
  quantity: number;
  // For builder bundles
  isBundle: boolean;
  bundleData?: {
    name: string;
    parts: Array<{
      productId: string;
      name: string;
      price: number;
    }>;
    previewImage: string;
  };
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  isLoading: boolean;
  
  // Actions
  addItem: (item: Omit<CartItem, 'id'>) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  
  // UI
  openCart: () => void;
  closeCart: () => void;
  
  // Sync
  syncWithServer: () => Promise<void>;
  mergeGuestCart: () => Promise<void>;
  
  // Computed
  itemCount: () => number;
  subtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      isLoading: false,

      addItem: async (item) => {
        set({ isLoading: true });
        
        try {
          // Check stock
          const stockCheck = await trpc.products.checkStock.query({
            productId: item.productId,
            quantity: item.quantity,
          });
          
          if (!stockCheck.available) {
            throw new Error('Ürün stokta yok');
          }
          
          // Add to cart
          const response = await trpc.cart.addItem.mutate(item);
          
          set((state) => ({
            items: [...state.items, { ...item, id: response.id }],
            isLoading: false,
          }));
          
          // Open cart drawer
          get().openCart();
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      removeItem: async (itemId) => {
        await trpc.cart.removeItem.mutate({ itemId });
        
        set((state) => ({
          items: state.items.filter((item) => item.id !== itemId),
        }));
      },

      updateQuantity: async (itemId, quantity) => {
        if (quantity < 1) {
          return get().removeItem(itemId);
        }
        
        await trpc.cart.updateQuantity.mutate({ itemId, quantity });
        
        set((state) => ({
          items: state.items.map((item) =>
            item.id === itemId ? { ...item, quantity } : item
          ),
        }));
      },

      clearCart: async () => {
        await trpc.cart.clear.mutate();
        set({ items: [] });
      },

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      syncWithServer: async () => {
        const serverCart = await trpc.cart.get.query();
        set({ items: serverCart.items });
      },

      mergeGuestCart: async () => {
        // Called after login
        const guestItems = get().items;
        if (guestItems.length === 0) return;
        
        await trpc.cart.merge.mutate({
          items: guestItems,
        });
        
        await get().syncWithServer();
      },

      itemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },

      subtotal: () => {
        return get().items.reduce((sum, item) => {
          if (item.isBundle && item.bundleData) {
            const bundleTotal = item.bundleData.parts.reduce(
              (s, p) => s + p.price,
              0
            );
            return sum + bundleTotal * item.quantity;
          }
          return sum + item.product.price * item.quantity;
        }, 0);
      },
    }),
    {
      name: 'zens-cart',
      partialize: (state) => ({
        items: state.items,
      }),
    }
  )
);
```

### Cart API (Backend)

```typescript
// packages/api/src/routers/cart.ts

import { z } from 'zod';
import { createRouter, publicProcedure, protectedProcedure } from '../trpc';

export const cartRouter = createRouter({
  // Get cart (user or guest)
  get: publicProcedure.query(async ({ ctx }) => {
    const cart = await getOrCreateCart(ctx);
    
    return {
      items: cart.items.map(formatCartItem),
      itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: calculateSubtotal(cart.items),
    };
  }),

  // Add item to cart
  addItem: publicProcedure
    .input(z.object({
      productId: z.string(),
      quantity: z.number().min(1).max(10),
      isBundle: z.boolean().optional(),
      bundleData: z.object({
        name: z.string(),
        parts: z.array(z.object({
          productId: z.string(),
          name: z.string(),
          price: z.number(),
        })),
        previewImage: z.string(),
      }).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const cart = await getOrCreateCart(ctx);
      
      // Validate product exists and has stock
      const product = await Product.findById(input.productId);
      
      if (!product || product.stockQuantity < input.quantity) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Ürün stokta yok',
        });
      }
      
      // Check if item already in cart
      const existingItem = cart.items.find(
        (item) => 
          item.productId === input.productId &&
          JSON.stringify(item.bundleData) === JSON.stringify(input.bundleData)
      );
      
      if (existingItem) {
        // Update quantity
        return CartItem.findByIdAndUpdate(
          existingItem.id,
          { quantity: existingItem.quantity + input.quantity },
          { new: true }
        );
      }
      
      // Add new item
      return CartItem.create({
        cartId: cart.id,
        productId: input.productId,
        quantity: input.quantity,
        priceAtAdd: product.price,
        isBundle: input.isBundle || false,
        bundleData: input.bundleData,
        bundleName: input.bundleData?.name,
      });
    }),

  // Remove item
  removeItem: publicProcedure
    .input(z.object({
      itemId: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      return CartItem.findByIdAndDelete(input.itemId);
    }),

  // Update quantity
  updateQuantity: publicProcedure
    .input(z.object({
      itemId: z.string(),
      quantity: z.number().min(1).max(10),
    }))
    .mutation(async ({ ctx, input }) => {
      return CartItem.findByIdAndUpdate(
        where: { id: input.itemId },
        data: { quantity: input.quantity },
      });
    }),

  // Merge guest cart into user cart (after login)
  merge: protectedProcedure
    .input(z.object({
      items: z.array(z.object({
        productId: z.string(),
        quantity: z.number(),
        isBundle: z.boolean().optional(),
        bundleData: z.any().optional(),
      })),
    }))
    .mutation(async ({ ctx, input }) => {
      const userCart = await getOrCreateUserCart(ctx.userId);
      
      for (const item of input.items) {
        // Check if already exists
        const existing = userCart.items.find(
          (i) => i.productId === item.productId
        );
        
        if (existing) {
          await CartItem.findByIdAndUpdate(
            existing.id,
            { quantity: existing.quantity + item.quantity }
          );
        } else {
          const product = await Product.findById(item.productId);
          
          if (product && product.stockQuantity >= item.quantity) {
            await CartItem.create({
              cartId: userCart.id,
              productId: item.productId,
              quantity: item.quantity,
              priceAtAdd: product.price,
              isBundle: item.isBundle || false,
              bundleData: item.bundleData,
            });
          }
        }
      }
      
      return { success: true };
    }),

  // Clear cart
  clear: publicProcedure.mutation(async ({ ctx }) => {
    const cart = await getOrCreateCart(ctx);
    
    await CartItem.deleteMany({ cartId: cart.id });
    
    return { success: true };
  }),

  // Apply coupon
  applyCoupon: publicProcedure
    .input(z.object({
      code: z.string().min(3).max(20),
    }))
    .mutation(async ({ ctx, input }) => {
      const cart = await getOrCreateCart(ctx);
      const subtotal = calculateSubtotal(cart.items);
      
      const coupon = await Coupon.findOne({
        code: input.code.toUpperCase(),
        isActive: true,
      });
      
      if (!coupon) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Geçersiz kupon kodu',
        });
      }
      
      // Validate coupon
      if (coupon.expiresAt && coupon.expiresAt < new Date()) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Bu kupon kodunun süresi dolmuş',
        });
      }
      
      if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Bu kupon kodu kullanım limitine ulaşmış',
        });
      }
      
      if (coupon.minOrderAmount && subtotal < Number(coupon.minOrderAmount)) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `Minimum sipariş tutarı ₺${coupon.minOrderAmount}`,
        });
      }
      
      // Calculate discount
      let discount = 0;
      if (coupon.discountType === 'PERCENTAGE') {
        discount = subtotal * (Number(coupon.discountValue) / 100);
      } else if (coupon.discountType === 'FIXED_AMOUNT') {
        discount = Number(coupon.discountValue);
      }
      
      // Apply max discount limit
      if (coupon.maxDiscountAmount) {
        discount = Math.min(discount, Number(coupon.maxDiscountAmount));
      }
      
      return {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discount,
        newTotal: subtotal - discount,
      };
    }),
});
```

---

## 📦 Order Management

### Order Creation Flow

```typescript
// packages/api/src/routers/orders.ts

export const ordersRouter = createRouter({
  // Create order from cart
  create: publicProcedure
    .input(z.object({
      shippingAddressId: z.string().optional(),
      shippingAddress: addressSchema.optional(),
      billingAddressId: z.string().optional(),
      billingAddress: addressSchema.optional(),
      shippingMethod: z.enum(['STANDARD', 'EXPRESS']),
      customerNote: z.string().max(500).optional(),
      couponCode: z.string().optional(),
      // Guest checkout
      guestEmail: z.string().email().optional(),
      guestPhone: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const cart = await getOrCreateCart(ctx);
      
      if (cart.items.length === 0) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Sepetiniz boş',
        });
      }
      
      // Validate stock for all items
      for (const item of cart.items) {
        const product = await Product.findById(item.productId);
        
        if (!product || product.stockQuantity < item.quantity) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: `${product?.nameJson?.tr || 'Ürün'} yeterli stokta yok`,
          });
        }
      }
      
      // Calculate totals
      const subtotal = calculateSubtotal(cart.items);
      const shippingCost = calculateShipping(input.shippingMethod, subtotal);
      let discountAmount = 0;
      let couponId = null;
      
      // Apply coupon if provided
      if (input.couponCode) {
        const couponResult = await applyCoupon(input.couponCode, subtotal);
        discountAmount = couponResult.discount;
        couponId = couponResult.couponId;
      }
      
      const taxAmount = 0; // Turkish jewelry is typically tax-included
      const total = subtotal + shippingCost - discountAmount + taxAmount;
      
      // Generate order number
      const orderNumber = await generateOrderNumber();
      
      // Create order using MongoDB session for transaction
      const session = await mongoose.startSession();
      session.startTransaction();
      
      try {
        // 1. Create order
        const order = await Order.create([{
          orderNumber,
          userId: ctx.userId,
          status: 'PENDING',
          paymentStatus: 'PENDING',
          subtotal,
          shippingCost,
          taxAmount,
          discountAmount,
          total,
          currency: 'TRY',
          shippingAddressId: input.shippingAddressId,
          billingAddressId: input.billingAddressId,
          shippingMethod: input.shippingMethod,
          customerNote: input.customerNote,
          couponCode: input.couponCode,
          couponId,
          guestEmail: input.guestEmail,
          guestPhone: input.guestPhone,
        }], { session });
        
        // 2. Create order items
        for (const cartItem of cart.items) {
          const product = await Product.findById(cartItem.productId)
            .session(session);
          const mainImage = await ProductImage.findOne({ 
            productId: cartItem.productId, 
            isMain: true 
          }).session(session);
          
          await OrderItem.create([{
            orderId: order[0]._id,
            productId: cartItem.productId,
            quantity: cartItem.quantity,
            unitPrice: product!.price,
            totalPrice: Number(product!.price) * cartItem.quantity,
            productName: product!.nameJson.tr,
            productSku: product!.sku,
            productImage: mainImage?.url,
            isBundle: cartItem.isBundle,
            bundleData: cartItem.bundleData,
            bundleParts: cartItem.isBundle 
              ? JSON.stringify(cartItem.bundleData?.parts) 
              : null,
          }], { session });
          
          // 3. Reserve stock (actual deduction on payment)
          await Product.findByIdAndUpdate(
            cartItem.productId,
            { $inc: { stockQuantity: -cartItem.quantity } },
            { session }
          );
        }
        
        // 4. Create order history entry
        await OrderHistory.create([{
          data: {
            orderId: order.id,
            status: 'PENDING',
            note: 'Sipariş oluşturuldu',
            changedBy: 'system',
          }], { session });
        
        // 5. Clear cart
        await CartItem.deleteMany({ cartId: cart.id }).session(session);
        
        await session.commitTransaction();
        return order[0];
      } catch (error) {
        await session.abortTransaction();
        throw error;
      } finally {
        session.endSession();
      }
      
      // 6. Create payment session
      const paymentSession = await createPaymentSession(order);
      
      return {
        orderId: order._id,
        orderNumber: order.orderNumber,
        paymentUrl: paymentSession.paymentPageUrl,
        paymentToken: paymentSession.token,
      };
    }),

  // Get user orders
  list: protectedProcedure
    .input(z.object({
      page: z.number().min(1).default(1),
      limit: z.number().min(1).max(50).default(10),
    }))
    .query(async ({ ctx, input }) => {
      const { page, limit } = input;
      const skip = (page - 1) * limit;
      
      const [orders, total] = await Promise.all([
        Order.find({ userId: ctx.userId })
          .populate({
            path: 'items',
            populate: {
              path: 'product',
              select: 'slug images',
            },
          })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Order.countDocuments({ userId: ctx.userId }),
      ]);
      
      return {
        orders,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    }),

  // Get single order
  get: publicProcedure
    .input(z.object({
      orderNumber: z.string(),
      email: z.string().email().optional(), // For guest orders
    }))
    .query(async ({ ctx, input }) => {
      const where: any = { orderNumber: input.orderNumber };
      
      if (ctx.userId) {
        where.userId = ctx.userId;
      } else if (input.email) {
        where.guestEmail = input.email;
      } else {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Sipariş görüntülemek için giriş yapın',
        });
      }
      
      const order = await Order.findOne(where)
        .populate('items')
        .populate('shippingAddress')
        .populate('shipments')
        .populate({
          path: 'history',
          options: { sort: { createdAt: -1 } },
        });
      
      if (!order) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Sipariş bulunamadı',
        });
      }
      
      return order;
    }),

  // Cancel order (if not shipped)
  cancel: protectedProcedure
    .input(z.object({
      orderId: z.string(),
      reason: z.string().min(10).max(500),
    }))
    .mutation(async ({ ctx, input }) => {
      const order = await Order.findOne({
        _id: input.orderId,
        userId: ctx.userId,
      });
      
      if (!order) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Sipariş bulunamadı',
        });
      }
      
      if (!['PENDING', 'CONFIRMED', 'PROCESSING'].includes(order.status)) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Bu sipariş iptal edilemez',
        });
      }
      
      // Cancel order and refund stock with transaction
      const session = await mongoose.startSession();
      session.startTransaction();
      
      try {
        // Update order status
        await tx.order.update({
          where: { id: order.id },
          data: {
            status: 'CANCELLED',
            cancelledAt: new Date(),
          },
        });
        
        // Restore stock
        const items = await OrderItem.find({ orderId: order._id }).session(session);
        
        for (const item of items) {
          await Product.findByIdAndUpdate(
            item.productId,
            { $inc: { stockQuantity: item.quantity } },
            { session }
          );
          
          await InventoryLog.create([{
            productId: item.productId,
            quantityChange: item.quantity,
            previousQty: 0, // Will be calculated
            newQty: 0, // Will be calculated
            reason: 'RETURN',
            note: `Sipariş iptali: ${order.orderNumber}`,
            referenceId: order._id,
          }], { session });
        }
        
        // Add history entry
        await OrderHistory.create([{
          orderId: order._id,
          status: 'CANCELLED',
          note: `İptal nedeni: ${input.reason}`,
          changedBy: ctx.userId,
        }], { session });
        
        await session.commitTransaction();
      } catch (error) {
        await session.abortTransaction();
        throw error;
      } finally {
        session.endSession();
      }
      
      // Process refund if payment was made
      if (order.paymentStatus === 'CAPTURED') {
        await processRefund(order._id);
      }
      
      // Send cancellation email
      await sendOrderCancellationEmail(order);
      
      return { success: true };
    }),
});
```

### Order Number Generation

```typescript
// packages/api/src/lib/orders/orderNumber.ts

export async function generateOrderNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = 'ZNS';
  
  // Get last order number for this year
  const lastOrder = await Order.findOne({
    orderNumber: { $regex: `^${prefix}-${year}` },
  }).sort({ orderNumber: -1 });
  
  let sequence = 1;
  
  if (lastOrder) {
    const lastSequence = parseInt(lastOrder.orderNumber.split('-')[2], 10);
    sequence = lastSequence + 1;
  }
  
  // Format: ZNS-2026-000001
  return `${prefix}-${year}-${sequence.toString().padStart(6, '0')}`;
}
```

---

## 📧 Email Notifications

### Email Templates

```typescript
// packages/email/src/templates/order-confirmation.tsx

import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Img,
  Link,
  Hr,
  Row,
  Column,
} from '@react-email/components';

interface OrderConfirmationProps {
  orderNumber: string;
  customerName: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
    image: string;
  }>;
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  shippingAddress: {
    street: string;
    city: string;
    postalCode: string;
  };
  trackingUrl: string;
}

export function OrderConfirmationEmail({
  orderNumber,
  customerName,
  items,
  subtotal,
  shipping,
  discount,
  total,
  shippingAddress,
  trackingUrl,
}: OrderConfirmationProps) {
  return (
    <Html>
      <Head />
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Img
              src="https://zensaksesuar.com/logo.png"
              width="120"
              height="40"
              alt="Zens"
            />
          </Section>

          {/* Greeting */}
          <Section style={content}>
            <Text style={heading}>
              Siparişiniz için teşekkürler, {customerName}! 💎
            </Text>
            <Text style={paragraph}>
              Sipariş numaranız: <strong>{orderNumber}</strong>
            </Text>
            <Text style={paragraph}>
              Siparişinizi hazırlıyoruz. Kargoya verildiğinde size haber vereceğiz.
            </Text>
          </Section>

          <Hr style={divider} />

          {/* Order Items */}
          <Section style={content}>
            <Text style={subheading}>Sipariş Detayları</Text>
            
            {items.map((item, index) => (
              <Row key={index} style={itemRow}>
                <Column style={{ width: '80px' }}>
                  <Img
                    src={item.image}
                    width="60"
                    height="60"
                    alt={item.name}
                    style={itemImage}
                  />
                </Column>
                <Column>
                  <Text style={itemName}>{item.name}</Text>
                  <Text style={itemQuantity}>Adet: {item.quantity}</Text>
                </Column>
                <Column style={{ textAlign: 'right' }}>
                  <Text style={itemPrice}>₺{item.price.toFixed(2)}</Text>
                </Column>
              </Row>
            ))}
          </Section>

          <Hr style={divider} />

          {/* Totals */}
          <Section style={content}>
            <Row>
              <Column>
                <Text style={totalLabel}>Ara Toplam:</Text>
              </Column>
              <Column style={{ textAlign: 'right' }}>
                <Text style={totalValue}>₺{subtotal.toFixed(2)}</Text>
              </Column>
            </Row>
            <Row>
              <Column>
                <Text style={totalLabel}>Kargo:</Text>
              </Column>
              <Column style={{ textAlign: 'right' }}>
                <Text style={totalValue}>
                  {shipping === 0 ? 'Ücretsiz' : `₺${shipping.toFixed(2)}`}
                </Text>
              </Column>
            </Row>
            {discount > 0 && (
              <Row>
                <Column>
                  <Text style={totalLabel}>İndirim:</Text>
                </Column>
                <Column style={{ textAlign: 'right' }}>
                  <Text style={{ ...totalValue, color: '#10b981' }}>
                    -₺{discount.toFixed(2)}
                  </Text>
                </Column>
              </Row>
            )}
            <Row>
              <Column>
                <Text style={grandTotalLabel}>Toplam:</Text>
              </Column>
              <Column style={{ textAlign: 'right' }}>
                <Text style={grandTotalValue}>₺{total.toFixed(2)}</Text>
              </Column>
            </Row>
          </Section>

          <Hr style={divider} />

          {/* Shipping Address */}
          <Section style={content}>
            <Text style={subheading}>Teslimat Adresi</Text>
            <Text style={paragraph}>
              {shippingAddress.street}
              <br />
              {shippingAddress.postalCode}, {shippingAddress.city}
            </Text>
          </Section>

          {/* CTA */}
          <Section style={content}>
            <Link href={trackingUrl} style={button}>
              Siparişimi Takip Et
            </Link>
          </Section>

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              Sorularınız için{' '}
              <Link href="mailto:destek@zensaksesuar.com">
                destek@zensaksesuar.com
              </Link>{' '}
              adresinden bize ulaşabilirsiniz.
            </Text>
            <Text style={footerText}>
              © {new Date().getFullYear()} Zens Aksesuar. Tüm hakları saklıdır.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

// Styles
const main = {
  backgroundColor: '#fefdfb',
  fontFamily: 'Inter, -apple-system, sans-serif',
};

const container = {
  maxWidth: '600px',
  margin: '0 auto',
  padding: '20px',
};

const header = {
  textAlign: 'center' as const,
  padding: '20px 0',
};

const content = {
  padding: '20px 0',
};

const heading = {
  fontSize: '24px',
  fontWeight: '600',
  color: '#27272a',
  marginBottom: '16px',
};

const subheading = {
  fontSize: '18px',
  fontWeight: '600',
  color: '#27272a',
  marginBottom: '12px',
};

const paragraph = {
  fontSize: '16px',
  color: '#52525b',
  lineHeight: '1.5',
};

const divider = {
  borderTop: '1px solid #e4e4e7',
  margin: '20px 0',
};

const button = {
  display: 'inline-block',
  backgroundColor: '#d4a853',
  color: '#ffffff',
  padding: '12px 24px',
  borderRadius: '8px',
  textDecoration: 'none',
  fontWeight: '600',
};

const footer = {
  textAlign: 'center' as const,
  padding: '20px 0',
};

const footerText = {
  fontSize: '14px',
  color: '#71717a',
};
```

### Email Service

```typescript
// packages/email/src/service.ts

import { Resend } from 'resend';
import { render } from '@react-email/render';
import { OrderConfirmationEmail } from './templates/order-confirmation';
import { ShippingUpdateEmail } from './templates/shipping-update';
import { PasswordResetEmail } from './templates/password-reset';
import { WelcomeEmail } from './templates/welcome';

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL = 'Zens Aksesuar <siparis@zensaksesuar.com>';

export async function sendOrderConfirmation(order: Order): Promise<void> {
  const html = render(
    <OrderConfirmationEmail
      orderNumber={order.orderNumber}
      customerName={order.user?.firstName || 'Değerli Müşterimiz'}
      items={order.items.map(item => ({
        name: item.productName,
        quantity: item.quantity,
        price: Number(item.totalPrice),
        image: item.productImage || '',
      }))}
      subtotal={Number(order.subtotal)}
      shipping={Number(order.shippingCost)}
      discount={Number(order.discountAmount)}
      total={Number(order.total)}
      shippingAddress={{
        street: order.shippingAddress?.street || '',
        city: order.shippingAddress?.city || '',
        postalCode: order.shippingAddress?.postalCode || '',
      }}
      trackingUrl={`https://zensaksesuar.com/account/orders/${order.orderNumber}`}
    />
  );

  await resend.emails.send({
    from: FROM_EMAIL,
    to: order.user?.email || order.guestEmail!,
    subject: `Sipariş Onayı - ${order.orderNumber}`,
    html,
  });
}

export async function sendShippingUpdate(order: Order, shipment: Shipment): Promise<void> {
  const html = render(
    <ShippingUpdateEmail
      orderNumber={order.orderNumber}
      customerName={order.user?.firstName || 'Değerli Müşterimiz'}
      carrier={shipment.carrier}
      trackingNumber={shipment.trackingNumber!}
      trackingUrl={shipment.trackingUrl!}
      estimatedDelivery={order.estimatedDelivery}
    />
  );

  await resend.emails.send({
    from: FROM_EMAIL,
    to: order.user?.email || order.guestEmail!,
    subject: `Siparişiniz Kargoya Verildi - ${order.orderNumber}`,
    html,
  });
}

export async function sendPasswordReset(email: string, resetUrl: string): Promise<void> {
  const html = render(
    <PasswordResetEmail resetUrl={resetUrl} />
  );

  await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: 'Şifre Sıfırlama - Zens Aksesuar',
    html,
  });
}

export async function sendWelcome(user: { email: string; firstName: string }): Promise<void> {
  const html = render(
    <WelcomeEmail firstName={user.firstName} />
  );

  await resend.emails.send({
    from: FROM_EMAIL,
    to: user.email,
    subject: 'Zens Ailesine Hoş Geldiniz! 💎',
    html,
  });
}
```

---

## 🚚 Shipping Integration

### DHL Shipping Provider

```typescript
// packages/api/src/services/shipping/dhl.ts

import axios from 'axios';

interface DHLConfig {
  apiKey: string;
  apiSecret: string;
  accountNumber: string;
  baseUrl: string;
}

const config: DHLConfig = {
  apiKey: process.env.DHL_API_KEY!,
  apiSecret: process.env.DHL_API_SECRET!,
  accountNumber: process.env.DHL_ACCOUNT_NUMBER!,
  baseUrl: process.env.DHL_API_URL || 'https://api-eu.dhl.com',
};

// DHL API client
const dhlClient = axios.create({
  baseURL: config.baseUrl,
  headers: {
    'DHL-API-Key': config.apiKey,
    'Content-Type': 'application/json',
  },
  auth: {
    username: config.apiKey,
    password: config.apiSecret,
  },
});

export class DHLProvider implements ShippingProvider {
  name = 'DHL';
  
  async createShipment(order: Order): Promise<ShipmentResult> {
    const shipmentRequest = {
      plannedShippingDateAndTime: new Date().toISOString(),
      pickup: {
        isRequested: false,
      },
      productCode: 'N', // DHL Domestic Express
      accounts: [
        {
          typeCode: 'shipper',
          number: config.accountNumber,
        },
      ],
      customerDetails: {
        shipperDetails: {
          postalAddress: {
            postalCode: process.env.STORE_POSTAL_CODE,
            cityName: process.env.STORE_CITY,
            countryCode: 'TR',
            addressLine1: process.env.STORE_ADDRESS,
          },
          contactInformation: {
            phone: process.env.STORE_PHONE,
            companyName: 'Zens Aksesuar',
            fullName: 'Zens Aksesuar',
          },
        },
        receiverDetails: {
          postalAddress: {
            postalCode: order.shippingAddress!.postalCode,
            cityName: order.shippingAddress!.city,
            countryCode: 'TR',
            addressLine1: order.shippingAddress!.street,
            addressLine2: order.shippingAddress!.district,
          },
          contactInformation: {
            phone: order.shippingAddress!.phone,
            fullName: `${order.shippingAddress!.firstName} ${order.shippingAddress!.lastName}`,
          },
        },
      },
      content: {
        packages: [
          {
            weight: calculateOrderWeight(order) / 1000, // Convert to kg
            dimensions: {
              length: 20,
              width: 15,
              height: 5,
            },
          },
        ],
        isCustomsDeclarable: false,
        description: 'Jewelry Accessories',
        incoterm: 'DAP',
        unitOfMeasurement: 'metric',
      },
    };
    
    const response = await dhlClient.post('/shipments', shipmentRequest);
    
    return {
      trackingNumber: response.data.shipmentTrackingNumber,
      trackingUrl: `https://www.dhl.com/tr-tr/home/tracking.html?tracking-id=${response.data.shipmentTrackingNumber}`,
      carrier: 'DHL',
      labelUrl: response.data.documents[0]?.url,
    };
  }
  
  async getTrackingInfo(trackingNumber: string): Promise<TrackingInfo> {
    const response = await dhlClient.get(`/track/shipments`, {
      params: { trackingNumber },
    });
    
    const shipment = response.data.shipments[0];
    
    return {
      status: mapDHLStatus(shipment.status.statusCode),
      location: shipment.status.location?.address?.addressLocality,
      timestamp: new Date(shipment.status.timestamp),
      events: shipment.events?.map((e: any) => ({
        status: mapDHLStatus(e.statusCode),
        location: e.location?.address?.addressLocality,
        timestamp: new Date(e.timestamp),
        description: e.description,
      })) || [],
    };
  }
  
  async calculateRate(destination: Address, weight: number): Promise<ShippingRate> {
    const response = await dhlClient.post('/rates', {
      customerDetails: {
        shipperDetails: {
          postalCode: process.env.STORE_POSTAL_CODE,
          cityName: process.env.STORE_CITY,
          countryCode: 'TR',
        },
        receiverDetails: {
          postalCode: destination.postalCode,
          cityName: destination.city,
          countryCode: destination.country || 'TR',
        },
      },
      accounts: [
        {
          typeCode: 'shipper',
          number: config.accountNumber,
        },
      ],
      plannedShippingDateAndTime: new Date().toISOString(),
      unitOfMeasurement: 'metric',
      isCustomsDeclarable: false,
      packages: [
        {
          weight: weight / 1000, // Convert to kg
          dimensions: { length: 20, width: 15, height: 5 },
        },
      ],
    });
    
    const product = response.data.products.find((p: any) => p.productCode === 'N');
    
    return {
      provider: 'DHL',
      price: product?.totalPrice?.[0]?.price || 49.90,
      currency: 'TRY',
      estimatedDays: product?.deliveryCapabilities?.estimatedDeliveryDateAndTime 
        ? Math.ceil((new Date(product.deliveryCapabilities.estimatedDeliveryDateAndTime).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        : 2,
    };
  }
}

// Map DHL status codes to internal status
function mapDHLStatus(statusCode: string): string {
  const statusMap: Record<string, string> = {
    'pre-transit': 'PREPARING',
    'transit': 'IN_TRANSIT',
    'out-for-delivery': 'OUT_FOR_DELIVERY',
    'delivered': 'DELIVERED',
    'failure': 'FAILED',
  };
  return statusMap[statusCode] || 'UNKNOWN';
}

// Shipping rate calculation
export async function calculateShippingRates(
  destination: Address,
  items: OrderItem[]
): Promise<ShippingRate[]> {
  const totalWeight = items.reduce((sum, item) => {
    const product = item.product;
    return sum + (Number(product.weight) || 50) * item.quantity; // default 50g per item
  }, 0);
  
  const dhlProvider = new DHLProvider();
  const rate = await dhlProvider.calculateRate(destination, totalWeight);
  
  return [rate];
}

// Free shipping threshold
export function calculateShipping(
  method: string,
  subtotal: number
): number {
  const FREE_SHIPPING_THRESHOLD = 500; // ₺500 üzeri ücretsiz kargo
  
  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    return 0;
  }
  
  const rates: Record<string, number> = {
    STANDARD: 29.90,
    EXPRESS: 49.90,
  };
  
  return rates[method] || 29.90;
}
```

---

## 📊 Inventory Management

### Stock Management

```typescript
// packages/api/src/services/inventory/manager.ts

export class InventoryManager {
  // Check stock availability
  async checkStock(productId: string, quantity: number): Promise<StockResult> {
    const product = await Product.findById(productId)
      .select('stockQuantity lowStockAlert allowBackorder trackInventory');
    
    if (!product) {
      return { available: false, message: 'Ürün bulunamadı' };
    }
    
    if (!product.trackInventory) {
      return { available: true };
    }
    
    if (product.stockQuantity >= quantity) {
      return { 
        available: true,
        remaining: product.stockQuantity - quantity,
      };
    }
    
    if (product.allowBackorder) {
      return { 
        available: true, 
        backorder: true,
        estimatedDate: addDays(new Date(), 7),
      };
    }
    
    return { 
      available: false, 
      message: 'Yeterli stok yok',
      remaining: product.stockQuantity,
    };
  }
  
  // Update stock with logging
  async updateStock(
    productId: string,
    quantityChange: number,
    reason: InventoryReason,
    note?: string,
    referenceId?: string
  ): Promise<void> {
    const session = await mongoose.startSession();
    session.startTransaction();
    
    try {
      const product = await Product.findById(productId).session(session);
      
      if (!product) throw new Error('Product not found');
      
      const previousQty = product.stockQuantity;
      const newQty = previousQty + quantityChange;
      
      // Update product stock
      await Product.findByIdAndUpdate(
        productId,
        { stockQuantity: newQty },
        { session }
      );
      
      // Log the change
      await InventoryLog.create([{
        productId,
        quantityChange,
        previousQty,
        newQty,
        reason,
        note,
        referenceId,
      }], { session });
      
      // Check low stock alert
      if (newQty <= product.lowStockAlert && newQty > 0) {
        await this.sendLowStockAlert(product);
      }
      
      // Check out of stock
      if (newQty <= 0) {
        await this.sendOutOfStockAlert(product);
      }
      
      await session.commitTransaction();
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }
  
  // Bulk stock update (for admin)
  async bulkUpdate(
    updates: Array<{ productId: string; newQuantity: number }>,
    reason: InventoryReason
  ): Promise<void> {
    for (const update of updates) {
      const product = await Product.findById(update.productId);
      
      if (product) {
        const change = update.newQuantity - product.stockQuantity;
        await this.updateStock(
          update.productId,
          change,
          reason,
          'Toplu güncelleme'
        );
      }
    }
  }
  
  // Get low stock products
  async getLowStockProducts(): Promise<Product[]> {
    return Product.find({
      $expr: { $lte: ['$stockQuantity', '$lowStockAlert'] },
      status: 'ACTIVE',
      trackInventory: true,
    }).sort({ stockQuantity: 1 });
  }
  
  private async sendLowStockAlert(product: Product): Promise<void> {
    // Send Slack/Email notification to admin
    await sendSlackNotification({
      channel: '#inventory-alerts',
      message: `⚠️ Düşük stok: ${product.nameJson.tr} (SKU: ${product.sku}) - Kalan: ${product.stockQuantity}`,
    });
  }
  
  private async sendOutOfStockAlert(product: typeof Product): Promise<void> {
    await sendSlackNotification({
      channel: '#inventory-alerts',
      message: `🚨 Stok tükendi: ${product.nameJson.tr} (SKU: ${product.sku})`,
    });
    
    // Update product status
    await Product.findByIdAndUpdate(product._id, { 
      status: 'OUT_OF_STOCK' 
    });
  }
}
```

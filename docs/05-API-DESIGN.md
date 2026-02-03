# Zens Aksesuar - API Design

## 🎯 Overview

The Zens Aksesuar API is built using **tRPC** for end-to-end type safety between the Next.js frontend and backend. This document covers all API routes, their inputs/outputs, and implementation patterns.

---

## 🏗️ API Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                                    API LAYER                                         │
└─────────────────────────────────────────────────────────────────────────────────────┘

Frontend (React)                    tRPC Client                    tRPC Server
┌─────────────────┐               ┌─────────────────┐            ┌─────────────────┐
│                 │               │                 │            │                 │
│  useQuery()     │──────────────►│  Type-Safe      │────────────►│  Routers       │
│  useMutation()  │◄──────────────│  Transport      │◄────────────│  Procedures    │
│                 │               │                 │            │                 │
└─────────────────┘               └─────────────────┘            └────────┬────────┘
                                                                          │
                                                                          ▼
                                                                 ┌─────────────────┐
                                                                 │    Services     │
                                                                 │                 │
                                                                 │  • MongoDB      │
                                                                 │  • Redis Cache  │
                                                                 │  • Albaraka POS │
                                                                 │  • DHL API      │
                                                                 │  • Resend Email │
                                                                 └─────────────────┘
```

---

## 📁 Router Structure

```typescript
// packages/api/src/root.ts

import { createTRPCRouter } from './trpc';

// Import routers
import { productRouter } from './routers/products';
import { categoryRouter } from './routers/categories';
import { builderRouter } from './routers/builder';
import { cartRouter } from './routers/cart';
import { checkoutRouter } from './routers/checkout';
import { orderRouter } from './routers/orders';
import { userRouter } from './routers/user';
import { authRouter } from './routers/auth';
import { wishlistRouter } from './routers/wishlist';
import { reviewRouter } from './routers/reviews';
import { adminRouter } from './routers/admin';

export const appRouter = createTRPCRouter({
  product: productRouter,
  category: categoryRouter,
  builder: builderRouter,
  cart: cartRouter,
  checkout: checkoutRouter,
  order: orderRouter,
  user: userRouter,
  auth: authRouter,
  wishlist: wishlistRouter,
  review: reviewRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
```

---

## 🛍️ Product Router

```typescript
// packages/api/src/routers/products.ts

import { z } from 'zod';
import { createTRPCRouter, publicProcedure, protectedProcedure } from '../trpc';
import { Product, Category } from '@/lib/models';

// Input schemas
const productFiltersSchema = z.object({
  categoryId: z.string().optional(),
  categorySlug: z.string().optional(),
  slotType: z.enum(['CHAIN', 'PENDANT', 'CHARM', 'CLASP', 'CONNECTOR', 'BEAD', 'SPACER', 'EXTENSION', 'NONE']).optional(),
  materialId: z.string().optional(),
  minPrice: z.number().optional(),
  maxPrice: z.number().optional(),
  tags: z.array(z.string()).optional(),
  search: z.string().optional(),
  sortBy: z.enum(['price_asc', 'price_desc', 'newest', 'popular', 'name']).optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(50).default(12),
});

export const productRouter = createTRPCRouter({
  // Get all products with filters
  list: publicProcedure
    .input(productFiltersSchema)
    .query(async ({ input }) => {
      const { page, limit, sortBy, ...filters } = input;
      const skip = (page - 1) * limit;

      // Build where clause
      const where: any = {
        isActive: true,
      };

      if (filters.categoryId) {
        where.categoryId = filters.categoryId;
      }

      if (filters.categorySlug) {
        where.category = { slug: filters.categorySlug };
      }

      if (filters.slotType) {
        where.slotType = filters.slotType;
      }

      if (filters.tags?.length) {
        where.tags = { hasSome: filters.tags };
      }

      if (filters.search) {
        where.OR = [
          { nameEn: { contains: filters.search, mode: 'insensitive' } },
          { nameTr: { contains: filters.search, mode: 'insensitive' } },
          { tags: { has: filters.search.toLowerCase() } },
        ];
      }

      if (filters.minPrice || filters.maxPrice) {
        where.basePriceTRY = {
          ...(filters.minPrice && { gte: filters.minPrice }),
          ...(filters.maxPrice && { lte: filters.maxPrice }),
        };
      }

      // Build orderBy
      let sort: any = { position: 1 };
      switch (sortBy) {
        case 'price_asc':
          sort = { basePriceTRY: 1 };
          break;
        case 'price_desc':
          sort = { basePriceTRY: -1 };
          break;
        case 'newest':
          sort = { createdAt: -1 };
          break;
        case 'name':
          sort = { nameEn: 1 };
          break;
      }

      const [products, total] = await Promise.all([
        Product.find(where)
          .sort(sort)
          .skip(skip)
          .limit(limit)
          .populate({
            path: 'variants',
            match: { isActive: true },
            options: { sort: { isDefault: -1 } },
          })
          .populate({
            path: 'images',
            options: { sort: { position: 1 }, limit: 2 },
          })
          .populate('category', 'id slug nameEn nameTr'),
        Product.countDocuments(where),
      ]);

      return {
        products,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    }),

  // Get single product by slug
  bySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const product = await Product.findOne({ slug: input.slug, isActive: true })
        .populate({
          path: 'variants',
          match: { isActive: true },
          populate: { path: 'material' },
          options: { sort: { isDefault: -1 } },
        })
        .populate({ path: 'images', options: { sort: { position: 1 } } })
        .populate('category')
        .populate('jewelryType')
        .populate({
          path: 'reviews',
          match: { isApproved: true },
          populate: { path: 'user', select: 'name' },
          options: { sort: { createdAt: -1 }, limit: 10 },
        });

      if (!product) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Product not found',
        });
      }

      // Calculate average rating
      const avgRating = product.reviews.length
        ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
        : null;

      return {
        ...product.toObject(),
        averageRating: avgRating,
        reviewCount: product.reviews.length,
      };
    }),

  // Get featured products
  featured: publicProcedure
    .input(z.object({ limit: z.number().min(1).max(20).default(8) }))
    .query(async ({ input }) => {
      return Product.find({ isActive: true, isFeatured: true })
        .sort({ position: 1 })
        .limit(input.limit)
        .populate({
          path: 'variants',
          match: { isActive: true },
          options: { sort: { isDefault: -1 }, limit: 1 },
        })
        .populate({ path: 'images', options: { sort: { position: 1 }, limit: 1 } });
    }),

  // Get related products
  related: publicProcedure
    .input(z.object({ productId: z.string(), limit: z.number().default(4) }))
    .query(async ({ input }) => {
      const product = await Product.findById(input.productId).select('categoryId tags');

      if (!product) return [];

      return Product.find({
        isActive: true,
        _id: { $ne: input.productId },
        $or: [
          { categoryId: product.categoryId },
          { tags: { $in: product.tags } },
        ],
      })
        .sort({ position: 1 })
        .limit(input.limit)
        .populate({
          path: 'variants',
          match: { isActive: true },
          options: { limit: 1 },
        })
        .populate({ path: 'images', options: { limit: 1 } });
    }),

  // Search products
  search: publicProcedure
    .input(z.object({ query: z.string().min(2) }))
    .query(async ({ input }) => {
      return Product.find({
        isActive: true,
        $or: [
          { nameEn: { $regex: input.query, $options: 'i' } },
          { nameTr: { $regex: input.query, $options: 'i' } },
          { tags: input.query.toLowerCase() },
          { sku: { $regex: input.query, $options: 'i' } },
        ],
      })
        .limit(10)
        .select('id slug nameEn nameTr basePriceTRY')
        .populate({ path: 'images', options: { limit: 1 }, select: 'url' });
    }),
});
```

---

## 🔧 Builder Router

```typescript
// packages/api/src/routers/builder.ts

import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from '../trpc';
import { Product, ProductVariant, JewelryType } from '@/lib/models';
import { compatibilityEngine } from '../services/compatibility/engine';

const selectedItemSchema = z.object({
  productId: z.string(),
  variantId: z.string(),
  slotType: z.string(),
  quantity: z.number().min(1).default(1),
});

const buildStateSchema = z.object({
  jewelryTypeId: z.string(),
  selectedItems: z.array(selectedItemSchema),
});

export const builderRouter = createTRPCRouter({
  // Get all jewelry types
  getJewelryTypes: publicProcedure.query(async () => {
    return JewelryType.find({ isActive: true }).sort({ position: 1 });
  }),

  // Get single jewelry type with slot configuration
  getJewelryType: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const jewelryType = await JewelryType.findOne({ 
        slug: input.slug, 
        isActive: true 
      });

      if (!jewelryType) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Jewelry type not found',
        });
      }

      return jewelryType;
    }),

  // Get compatible products for a slot
  getCompatibleParts: publicProcedure
    .input(z.object({
      jewelryTypeId: z.string(),
      targetSlot: z.string(),
      selectedItems: z.array(selectedItemSchema).default([]),
    }))
    .query(async ({ input }) => {
      // Get all products for this slot type
      const products = await Product.find({
        slotType: input.targetSlot,
        isActive: true,
      })
        .populate({
          path: 'variants',
          match: { isActive: true, stock: { $gt: 0 } },
          populate: { path: 'material' },
        })
        .populate({ path: 'images', options: { limit: 1 } })
        .sort({ position: 1 });

      // Build current state for compatibility check
      const buildState = {
        jewelryTypeId: input.jewelryTypeId,
        selectedItems: new Map(),
      };

      // Load selected items with full data
      for (const item of input.selectedItems) {
        const product = await Product.findById(item.productId);
        const variant = await ProductVariant.findById(item.variantId);

        if (product && variant) {
          const key = `${item.slotType}-${variant.id}`;
          buildState.selectedItems.set(key, {
            product,
            variant,
            slotType: item.slotType,
            quantity: item.quantity,
          });
        }
      }

      // Check compatibility for each product
      const results = [];
      for (const product of products) {
        for (const variant of product.variants) {
          const compatibility = await compatibilityEngine.canAddProduct(
            product,
            variant,
            buildState
          );

          results.push({
            product: {
              id: product.id,
              slug: product.slug,
              nameEn: product.nameEn,
              nameTr: product.nameTr,
              basePriceTRY: product.basePriceTRY,
              slotType: product.slotType,
              tags: product.tags,
              image: product.images[0]?.url,
            },
            variant: {
              id: variant.id,
              sku: variant.sku,
              nameEn: variant.nameEn,
              nameTr: variant.nameTr,
              priceTRY: variant.priceTRY,
              stock: variant.stock,
              material: variant.material,
              images: variant.images,
            },
            isCompatible: compatibility.isCompatible,
            isRecommended: (compatibility.recommendations?.length || 0) > 0,
            incompatibilityReason: compatibility.messages[0],
          });
        }
      }

      // Sort: compatible first, then recommended, then others
      return results.sort((a, b) => {
        if (a.isCompatible !== b.isCompatible) {
          return a.isCompatible ? -1 : 1;
        }
        if (a.isRecommended !== b.isRecommended) {
          return a.isRecommended ? -1 : 1;
        }
        return 0;
      });
    }),

  // Validate a complete build
  validateBuild: publicProcedure
    .input(buildStateSchema)
    .mutation(async ({ input }) => {
      // Get jewelry type
      const jewelryType = await JewelryType.findById(input.jewelryTypeId);

      if (!jewelryType) {
        return {
          isValid: false,
          errors: [{ en: 'Invalid jewelry type', tr: 'Geçersiz takı tipi' }],
          warnings: [],
        };
      }

      // Build state map
      const buildState = {
        jewelryTypeId: input.jewelryTypeId,
        selectedItems: new Map(),
      };

      for (const item of input.selectedItems) {
        const product = await Product.findById(item.productId);
        const variant = await ProductVariant.findById(item.variantId);

        if (product && variant) {
          const key = `${item.slotType}-${variant.id}`;
          buildState.selectedItems.set(key, {
            product,
            variant,
            slotType: item.slotType,
            quantity: item.quantity,
          });
        }
      }

      return compatibilityEngine.validateBuild(buildState);
    }),

  // Generate preview image for completed build
  generatePreview: publicProcedure
    .input(buildStateSchema)
    .mutation(async ({ input }) => {
      // This would generate a composite image using Sharp.js
      // and upload to S3, returning the URL
      
      const imageUrl = await generateBuilderPreview(input);
      
      return { previewImage: imageUrl };
    }),
});
```

---

## 🛒 Cart Router

```typescript
// packages/api/src/routers/cart.ts

import { z } from 'zod';
import { createTRPCRouter, publicProcedure, protectedProcedure } from '../trpc';
import { Cart, ProductVariant, Product, Material } from '@/lib/models';
import { getOrCreateCart } from '../services/cart';

const addItemSchema = z.object({
  variantId: z.string(),
  quantity: z.number().min(1).default(1),
  isBundle: z.boolean().default(false),
  bundleData: z.object({
    jewelryTypeId: z.string(),
    jewelryTypeName: z.string(),
    parts: z.array(z.object({
      productId: z.string(),
      variantId: z.string(),
      productName: z.string(),
      variantName: z.string().nullable(),
      slotType: z.string(),
      quantity: z.number(),
      price: z.number(),
    })),
    totalPrice: z.number(),
    previewImage: z.string().optional(),
  }).optional(),
});

export const cartRouter = createTRPCRouter({
  // Get current cart
  get: publicProcedure.query(async ({ ctx }) => {
    const cart = await getOrCreateCart(ctx.session?.user?.id, ctx.sessionId);

    if (!cart) return null;

    const cartWithItems = await Cart.findById(cart.id)
      .populate({
        path: 'items.variant',
        populate: [
          { path: 'product', populate: { path: 'images', options: { limit: 1 } } },
          { path: 'material' },
        ],
      })
      .populate('coupon');

    if (!cartWithItems) return null;

    // Sort items by addedAt descending
    const sortedItems = cartWithItems.items.sort(
      (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
    );

    // Calculate totals
    const subtotal = sortedItems.reduce((sum, item) => {
      if (item.isBundle && item.bundleData) {
        return sum + item.bundleData.totalPrice * item.quantity;
      }
      return sum + Number(item.variant.priceTRY) * item.quantity;
    }, 0);

    let discount = 0;
    if (cartWithItems.coupon) {
      discount = calculateDiscount(cartWithItems.coupon, subtotal, sortedItems);
    }

    const shipping = subtotal >= 500 ? 0 : 29.90;
    const total = subtotal - discount + shipping;

    return {
      ...cartWithItems.toObject(),
      items: sortedItems,
      subtotal,
      discount,
      shipping,
      total,
      freeShippingThreshold: 500,
      freeShippingRemaining: Math.max(0, 500 - subtotal),
    };
  }),

  // Add item to cart
  addItem: publicProcedure
    .input(addItemSchema)
    .mutation(async ({ ctx, input }) => {
      const cart = await getOrCreateCart(ctx.session?.user?.id, ctx.sessionId);

      // Check stock availability
      const variant = await ProductVariant.findById(input.variantId);

      if (!variant) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Product variant not found',
        });
      }

      const availableStock = variant.stock - variant.reservedStock;
      if (availableStock < input.quantity) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Not enough stock available',
        });
      }

      // Check if item already in cart
      const existingItem = cart.items.find(
        (item) =>
          item.variantId.toString() === input.variantId &&
          item.isBundle === input.isBundle &&
          (!input.isBundle || JSON.stringify(item.bundleData) === JSON.stringify(input.bundleData))
      );

      if (existingItem && !input.isBundle) {
        // Update quantity
        await Cart.updateOne(
          { _id: cart.id, 'items._id': existingItem._id },
          { 
            $set: { 'items.$.quantity': existingItem.quantity + input.quantity },
            $currentDate: { 'items.$.updatedAt': true },
          }
        );
      } else {
        // Create new item
        await Cart.findByIdAndUpdate(cart.id, {
          $push: {
            items: {
              variantId: input.variantId,
              quantity: input.quantity,
              isBundle: input.isBundle,
              bundleData: input.bundleData,
              addedAt: new Date(),
            },
          },
        });
      }

      // Reserve stock
      await ProductVariant.findByIdAndUpdate(input.variantId, {
        $inc: { reservedStock: input.quantity },
      });

      return { success: true };
    }),

  // Update item quantity
  updateQuantity: publicProcedure
    .input(z.object({
      itemId: z.string(),
      quantity: z.number().min(0),
    }))
    .mutation(async ({ ctx, input }) => {
      const cart = await getOrCreateCart(ctx.session?.user?.id, ctx.sessionId);

      const cartDoc = await Cart.findById(cart.id);
      const item = cartDoc?.items.id(input.itemId);

      if (!item) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Cart item not found',
        });
      }

      const variant = await ProductVariant.findById(item.variantId);
      const quantityDiff = input.quantity - item.quantity;

      if (input.quantity === 0) {
        // Remove item
        await Cart.findByIdAndUpdate(cart.id, {
          $pull: { items: { _id: input.itemId } },
        });
        
        // Release reserved stock
        await ProductVariant.findByIdAndUpdate(item.variantId, {
          $inc: { reservedStock: -item.quantity },
        });
      } else {
        // Check stock if increasing quantity
        if (quantityDiff > 0) {
          const availableStock = variant.stock - variant.reservedStock;
          if (availableStock < quantityDiff) {
            throw new TRPCError({
              code: 'BAD_REQUEST',
              message: 'Not enough stock available',
            });
          }
        }

        // Update quantity
        await Cart.updateOne(
          { _id: cart.id, 'items._id': input.itemId },
          { $set: { 'items.$.quantity': input.quantity } }
        );

        // Update reserved stock
        await ProductVariant.findByIdAndUpdate(item.variantId, {
          $inc: { reservedStock: quantityDiff },
        });
      }

      return { success: true };
    }),

  // Remove item
  removeItem: publicProcedure
    .input(z.object({ itemId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const cart = await getOrCreateCart(ctx.session?.user?.id, ctx.sessionId);

      const cartDoc = await Cart.findById(cart.id);
      const item = cartDoc?.items.id(input.itemId);

      if (!item) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Cart item not found',
        });
      }

      // Remove item
      await Cart.findByIdAndUpdate(cart.id, {
        $pull: { items: { _id: input.itemId } },
      });

      // Release reserved stock
      await ProductVariant.findByIdAndUpdate(item.variantId, {
        $inc: { reservedStock: -item.quantity },
      });

      return { success: true };
    }),

  // Apply coupon
  applyCoupon: publicProcedure
    .input(z.object({ code: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const cart = await getOrCreateCart(ctx.session?.user?.id, ctx.sessionId);

      const coupon = await Coupon.findOne({ code: input.code.toUpperCase() });

      if (!coupon) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Invalid coupon code',
        });
      }

      // Validate coupon
      const now = new Date();
      if (!coupon.isActive) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'This coupon is no longer active',
        });
      }

      if (coupon.validFrom > now) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'This coupon is not yet valid',
        });
      }

      if (coupon.validUntil && coupon.validUntil < now) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'This coupon has expired',
        });
      }

      if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'This coupon has reached its usage limit',
        });
      }

      // Apply coupon to cart
      await Cart.findByIdAndUpdate(cart.id, { couponId: coupon._id });

      return { success: true, coupon };
    }),

  // Remove coupon
  removeCoupon: publicProcedure.mutation(async ({ ctx }) => {
    const cart = await getOrCreateCart(ctx.session?.user?.id, ctx.sessionId);

    await Cart.findByIdAndUpdate(cart.id, { $unset: { couponId: 1 } });

    return { success: true };
  }),

  // Clear cart
  clear: publicProcedure.mutation(async ({ ctx }) => {
    const cart = await getOrCreateCart(ctx.session?.user?.id, ctx.sessionId);

    // Get all items to release stock
    const cartDoc = await Cart.findById(cart.id);
    const items = cartDoc?.items || [];

    // Release all reserved stock
    for (const item of items) {
      await ProductVariant.findByIdAndUpdate(item.variantId, {
        $inc: { reservedStock: -item.quantity },
      });
    }

    // Clear items and coupon
    await Cart.findByIdAndUpdate(cart.id, { 
      $set: { items: [] },
      $unset: { couponId: 1 },
    });

    return { success: true };
  }),
});
```

---

## 💳 Checkout Router

```typescript
// packages/api/src/routers/checkout.ts

import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '../trpc';
import { Cart, Order, Address, ProductVariant, Coupon } from '@/lib/models';
import { albarakaService } from '../services/payment/albaraka';
import { emailService } from '../services/email';
import { generateOrderNumber } from '../lib/utils';

const addressSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(10),
  line1: z.string().min(5),
  line2: z.string().optional(),
  city: z.string().min(2),
  district: z.string().min(2),
  postalCode: z.string().min(5),
  country: z.string().default('TR'),
});

const checkoutInputSchema = z.object({
  shippingAddress: addressSchema,
  billingAddress: addressSchema.optional(),
  sameAsShipping: z.boolean().default(true),
  notes: z.string().optional(),
  giftMessage: z.string().optional(),
  saveAddress: z.boolean().default(false),
});

export const checkoutRouter = createTRPCRouter({
  // Initialize checkout
  initialize: protectedProcedure
    .input(checkoutInputSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      // Get cart
      const cart = await Cart.findOne({ userId })
        .populate({
          path: 'items.variant',
          populate: { path: 'product' },
        })
        .populate('coupon');

      if (!cart || cart.items.length === 0) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Cart is empty',
        });
      }

      // Validate stock
      for (const item of cart.items) {
        const currentStock = await ProductVariant.findById(item.variantId)
          .select('stock');

        if (!currentStock || currentStock.stock < item.quantity) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: `${item.variant.product.nameEn} is out of stock`,
          });
        }
      }

      // Calculate totals
      const subtotal = cart.items.reduce((sum, item) => {
        if (item.isBundle && item.bundleData) {
          return sum + item.bundleData.totalPrice * item.quantity;
        }
        return sum + Number(item.variant.priceTRY) * item.quantity;
      }, 0);

      const discount = cart.coupon
        ? calculateDiscount(cart.coupon, subtotal, cart.items)
        : 0;
      
      const shipping = subtotal >= 500 ? 0 : 29.90;
      const total = subtotal - discount + shipping;

      // Create order items array
      const orderItems = cart.items.map((item) => ({
        variantId: item.variantId,
        productName: item.variant.product.nameEn,
        variantName: item.variant.nameEn,
        quantity: item.quantity,
        unitPrice: item.isBundle ? item.bundleData.totalPrice : item.variant.priceTRY,
        totalPrice: item.isBundle
          ? item.bundleData.totalPrice * item.quantity
          : Number(item.variant.priceTRY) * item.quantity,
        isBundle: item.isBundle,
        bundleData: item.bundleData,
      }));

      // Create order
      const order = await Order.create({
        userId,
        orderNumber: generateOrderNumber(),
        status: 'PENDING',
        subtotalTRY: subtotal,
        shippingTRY: shipping,
        discountTRY: discount,
        totalTRY: total,
        shippingAddress: input.shippingAddress,
        billingAddress: input.sameAsShipping
          ? input.shippingAddress
          : input.billingAddress,
        couponCode: cart.coupon?.code,
        notes: input.notes,
        giftMessage: input.giftMessage,
        items: orderItems,
        history: [{
          status: 'PENDING',
          note: 'Order created',
          createdAt: new Date(),
        }],
      });

      // Save address if requested
      if (input.saveAddress) {
        await Address.findOneAndUpdate(
          { userId, line1: input.shippingAddress.line1, city: input.shippingAddress.city },
          { userId, ...input.shippingAddress },
          { upsert: true }
        );
      }

      // Initialize Albaraka Sanal POS payment
      const paymentForm = await albarakaService.createCheckoutForm({
        orderId: order._id.toString(),
        orderNumber: order.orderNumber,
        price: total,
        items: cart.items.map((item) => ({
          id: item.variantId,
          name: item.variant.product.nameEn,
          category: 'Jewelry',
          price: item.isBundle ? item.bundleData.totalPrice : Number(item.variant.priceTRY),
          quantity: item.quantity,
        })),
        buyer: {
          id: userId,
          name: input.shippingAddress.fullName.split(' ')[0],
          surname: input.shippingAddress.fullName.split(' ').slice(1).join(' ') || '',
          email: ctx.session.user.email!,
          phone: input.shippingAddress.phone,
          address: `${input.shippingAddress.line1} ${input.shippingAddress.line2 || ''}`,
          city: input.shippingAddress.city,
          country: 'Turkey',
        },
      });

      // Update order with payment token
      await Order.findByIdAndUpdate(order._id, { albarakaToken: paymentForm.token });

      return {
        orderId: order._id.toString(),
        orderNumber: order.orderNumber,
        checkoutFormContent: paymentForm.checkoutFormContent,
        token: paymentForm.token,
      };
    }),

  // Complete checkout (called by Albaraka callback)
  complete: protectedProcedure
    .input(z.object({ token: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Retrieve payment result from Albaraka
      const result = await albarakaService.retrieveCheckoutForm(input.token);

      // Find order by token
      const order = await Order.findOne({ albarakaToken: input.token });

      if (!order) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Order not found',
        });
      }

      if (result.status === 'success' && result.paymentStatus === 'SUCCESS') {
        // Payment successful - use session for transaction
        const session = await mongoose.startSession();
        await session.withTransaction(async () => {
          // Update order status
          await Order.findByIdAndUpdate(order._id, {
            status: 'CONFIRMED',
            paymentMethod: 'albaraka',
            albarakaPaymentId: result.paymentId,
            paidAt: new Date(),
            $push: {
              history: {
                status: 'CONFIRMED',
                note: 'Payment confirmed via Albaraka Sanal POS',
                metadata: { paymentId: result.paymentId },
                createdAt: new Date(),
              },
            },
          }, { session });

          // Create payment record
          await Payment.create([{
            orderId: order._id,
            provider: 'albaraka',
            externalId: result.paymentId,
            status: 'COMPLETED',
            amount: order.totalTRY,
            currency: 'TRY',
            metadata: result,
          }], { session });

          // Deduct stock (convert reserved to sold)
          for (const item of order.items) {
            await ProductVariant.findByIdAndUpdate(item.variantId, {
              $inc: { stock: -item.quantity, reservedStock: -item.quantity },
            }, { session });
          }

          // Increment coupon usage if used
          if (order.couponCode) {
            await Coupon.findOneAndUpdate(
              { code: order.couponCode },
              { $inc: { usageCount: 1 } },
              { session }
            );
          }

          // Clear cart
          await Cart.findOneAndUpdate(
            { userId: order.userId },
            { $set: { items: [] } },
            { session }
          );
        });
        await session.endSession();

        // Send confirmation email
        await emailService.sendOrderConfirmation({
          to: ctx.session.user.email!,
          orderNumber: order.orderNumber,
          items: order.items,
          total: order.totalTRY,
        });

        return { success: true, orderId: order._id.toString() };
      } else {
        // Payment failed
        await Order.findByIdAndUpdate(order._id, {
          status: 'CANCELLED',
          cancelledAt: new Date(),
        });

        await Payment.create({
          orderId: order._id,
          provider: 'albaraka',
          status: 'FAILED',
          amount: order.totalTRY,
          failureReason: result.errorMessage,
          metadata: result,
        });

        // Release reserved stock
        for (const item of order.items) {
          await ProductVariant.findByIdAndUpdate(item.variantId, {
            $inc: { reservedStock: -item.quantity },
          });
        }

        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: result.errorMessage || 'Payment failed',
        });
      }
    }),

  // Get saved addresses
  getAddresses: protectedProcedure.query(async ({ ctx }) => {
    return Address.find({ userId: ctx.session.user.id }).sort({ isDefault: -1 });
  }),
});
```

---

## 🔐 Authentication

```typescript
// packages/api/src/routers/auth.ts

import { z } from 'zod';
import { createTRPCRouter, publicProcedure, protectedProcedure } from '../trpc';
import { hash, verify } from '@node-rs/argon2';
import { User, VerificationToken } from '@/lib/models';
import { emailService } from '../services/email';

export const authRouter = createTRPCRouter({
  // Register new user
  register: publicProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string().min(8),
      name: z.string().min(2),
      phone: z.string().optional(),
      marketingConsent: z.boolean().default(false),
    }))
    .mutation(async ({ input }) => {
      // Check if user exists
      const existing = await User.findOne({ email: input.email.toLowerCase() });

      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'An account with this email already exists',
        });
      }

      // Hash password
      const passwordHash = await hash(input.password);

      // Create user
      const user = await User.create({
        email: input.email.toLowerCase(),
        passwordHash,
        name: input.name,
        phone: input.phone,
        marketingConsent: input.marketingConsent,
      });

      // Send welcome email
      await emailService.sendWelcome({
        to: user.email,
        name: user.name || 'Customer',
      });

      return { success: true, userId: user._id.toString() };
    }),

  // Request password reset
  forgotPassword: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .mutation(async ({ input }) => {
      const user = await User.findOne({ email: input.email.toLowerCase() });

      // Always return success to prevent email enumeration
      if (!user) {
        return { success: true };
      }

      // Generate reset token
      const token = generateSecureToken();
      const expires = new Date(Date.now() + 3600000); // 1 hour

      await VerificationToken.create({
        identifier: user.email,
        token,
        expires,
      });

      // Send reset email
      await emailService.sendPasswordReset({
        to: user.email,
        resetUrl: `${process.env.NEXT_PUBLIC_URL}/auth/reset-password?token=${token}`,
      });

      return { success: true };
    }),

  // Reset password
  resetPassword: publicProcedure
    .input(z.object({
      token: z.string(),
      password: z.string().min(8),
    }))
    .mutation(async ({ input }) => {
      const verification = await VerificationToken.findOne({ token: input.token });

      if (!verification || verification.expires < new Date()) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Invalid or expired reset token',
        });
      }

      const passwordHash = await hash(input.password);

      await User.findOneAndUpdate(
        { email: verification.identifier },
        { passwordHash }
      );

      // Delete used token
      await VerificationToken.deleteOne({ token: input.token });

      return { success: true };
    }),

  // Get current user
  me: protectedProcedure.query(async ({ ctx }) => {
    return User.findById(ctx.session.user.id)
      .select('id email name phone role locale marketingConsent createdAt');
  }),

  // Update profile
  updateProfile: protectedProcedure
    .input(z.object({
      name: z.string().min(2).optional(),
      phone: z.string().optional(),
      locale: z.enum(['tr', 'en']).optional(),
      marketingConsent: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return User.findByIdAndUpdate(ctx.session.user.id, input, { new: true });
    }),

  // Change password
  changePassword: protectedProcedure
    .input(z.object({
      currentPassword: z.string(),
      newPassword: z.string().min(8),
    }))
    .mutation(async ({ ctx, input }) => {
      const user = await User.findById(ctx.session.user.id);

      if (!user?.passwordHash) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Cannot change password for OAuth accounts',
        });
      }

      const valid = await verify(user.passwordHash, input.currentPassword);
      if (!valid) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Current password is incorrect',
        });
      }

      const passwordHash = await hash(input.newPassword);

      await User.findByIdAndUpdate(user._id, { passwordHash });

      return { success: true };
    }),
});
```

---

## 📦 Response Types

All API responses follow consistent patterns:

```typescript
// Success with data
{ data: T }

// Success with message
{ success: true, message?: string }

// Paginated response
{
  data: T[],
  pagination: {
    page: number,
    limit: number,
    total: number,
    totalPages: number,
  }
}

// Error response (thrown as TRPCError)
{
  code: 'NOT_FOUND' | 'UNAUTHORIZED' | 'BAD_REQUEST' | 'CONFLICT' | 'INTERNAL_SERVER_ERROR',
  message: string,
}
```

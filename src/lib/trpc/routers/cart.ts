import { z } from 'zod';
import { createTRPCRouter, publicProcedure, protectedProcedure } from '../server';
import { Cart, CartItem, ProductVariant, Coupon } from '@/lib/db/models';
import { TRPCError } from '@trpc/server';
import mongoose from 'mongoose';

// Type helper for cart item
interface CartItemDoc {
  _id: mongoose.Types.ObjectId;
  cartId: mongoose.Types.ObjectId;
  variantId: mongoose.Types.ObjectId;
  quantity: number;
  isBundle?: boolean;
  bundleData?: unknown;
}

interface CartItemResult {
  _id: string;
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  image?: string;
  isBundle?: boolean;
  bundleData?: unknown;
}

export const cartRouter = createTRPCRouter({
  // Get cart
  get: publicProcedure
    .input(z.object({ sessionId: z.string().optional() }))
    .query(async ({ ctx, input }) => {
      const userId = ctx.session?.user?.id;
      const { sessionId } = input;

      let cart;
      if (userId) {
        cart = await Cart.findOne({ userId }).lean();
      } else if (sessionId) {
        cart = await Cart.findOne({ sessionId }).lean();
      }

      if (!cart) {
        return { items: [], subtotal: 0, itemCount: 0 };
      }

      const cartItems = await CartItem.find({ cartId: cart._id })
        .populate({
          path: 'variantId',
          populate: { path: 'productId' },
        })
        .lean() as CartItemDoc[];

      const items: CartItemResult[] = cartItems.map((item: CartItemDoc) => {
        const variant = item.variantId as unknown as {
          _id: { toString: () => string };
          priceTRY: { toString: () => string };
          productId: {
            _id: { toString: () => string };
            slug: string;
            nameTr: string;
            nameEn: string;
          };
          images: string[];
          sku: string;
        };

        return {
          _id: item._id.toString(),
          variantId: variant._id.toString(),
          productId: variant.productId._id.toString(),
          slug: variant.productId.slug,
          name: variant.productId.nameTr,
          sku: variant.sku,
          price: parseFloat(variant.priceTRY?.toString() || '0'),
          quantity: item.quantity,
          image: variant.images?.[0],
          isBundle: item.isBundle,
          bundleData: item.bundleData,
        };
      });

      const subtotal = items.reduce((sum: number, item: CartItemResult) => sum + item.price * item.quantity, 0);
      const itemCount = items.reduce((sum: number, item: CartItemResult) => sum + item.quantity, 0);

      return { items, subtotal, itemCount };
    }),

  // Add item to cart
  addItem: publicProcedure
    .input(
      z.object({
        variantId: z.string(),
        quantity: z.number().min(1).default(1),
        sessionId: z.string().optional(),
        isBundle: z.boolean().optional(),
        bundleData: z.object({
          baseProductId: z.string(),
          componentIds: z.array(z.string()),
          jewelryTypeId: z.string(),
          previewImage: z.string().optional(),
        }).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session?.user?.id;
      const { variantId, quantity, sessionId, isBundle, bundleData } = input;

      // Verify variant exists and has stock
      const variant = await ProductVariant.findById(variantId).lean();
      if (!variant) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Variant not found' });
      }

      const availableStock = variant.stock - variant.reservedStock;
      if (availableStock < quantity) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Insufficient stock' });
      }

      // Find or create cart
      let cart;
      if (userId) {
        cart = await Cart.findOne({ userId });
        if (!cart) {
          cart = await Cart.create({
            userId,
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
          });
        }
      } else if (sessionId) {
        cart = await Cart.findOne({ sessionId });
        if (!cart) {
          cart = await Cart.create({
            sessionId,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days for guest
          });
        }
      } else {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Session ID required for guest cart' });
      }

      // Check if item already in cart
      const existingItem = await CartItem.findOne({ cartId: cart._id, variantId });

      if (existingItem && !isBundle) {
        // Update quantity
        existingItem.quantity += quantity;
        await existingItem.save();
      } else {
        // Add new item
        await CartItem.create({
          cartId: cart._id,
          variantId,
          quantity,
          isBundle: isBundle || false,
          bundleData,
        });
      }

      return { success: true };
    }),

  // Update item quantity
  updateQuantity: publicProcedure
    .input(
      z.object({
        itemId: z.string(),
        quantity: z.number().min(0),
      })
    )
    .mutation(async ({ input }) => {
      const { itemId, quantity } = input;

      if (quantity === 0) {
        await CartItem.findByIdAndDelete(itemId);
      } else {
        await CartItem.findByIdAndUpdate(itemId, { quantity });
      }

      return { success: true };
    }),

  // Remove item
  removeItem: publicProcedure
    .input(z.object({ itemId: z.string() }))
    .mutation(async ({ input }) => {
      await CartItem.findByIdAndDelete(input.itemId);
      return { success: true };
    }),

  // Apply coupon
  applyCoupon: publicProcedure
    .input(z.object({ code: z.string(), sessionId: z.string().optional() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session?.user?.id;
      const { code, sessionId } = input;

      // Find cart
      let cart;
      if (userId) {
        cart = await Cart.findOne({ userId });
      } else if (sessionId) {
        cart = await Cart.findOne({ sessionId });
      }

      if (!cart) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Cart not found' });
      }

      // Find coupon
      const coupon = await Coupon.findOne({
        code: code.toUpperCase(),
        isActive: true,
        validFrom: { $lte: new Date() },
        validUntil: { $gte: new Date() },
      }).lean();

      if (!coupon) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Invalid or expired coupon' });
      }

      // Check usage limit
      if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Coupon usage limit reached' });
      }

      // Apply coupon to cart
      cart.couponId = coupon._id;
      await cart.save();

      return {
        success: true,
        coupon: {
          code: coupon.code,
          type: coupon.type,
          value: parseFloat(coupon.value.toString()),
        },
      };
    }),

  // Merge guest cart to user cart (after login)
  mergeGuestCart: protectedProcedure
    .input(z.object({ sessionId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      const { sessionId } = input;

      // Find guest cart
      const guestCart = await Cart.findOne({ sessionId });
      if (!guestCart) {
        return { success: true };
      }

      // Find or create user cart
      let userCart = await Cart.findOne({ userId });
      if (!userCart) {
        userCart = await Cart.create({
          userId,
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        });
      }

      // Move items from guest cart to user cart
      const guestItems = await CartItem.find({ cartId: guestCart._id });

      for (const item of guestItems) {
        const existingItem = await CartItem.findOne({
          cartId: userCart._id,
          variantId: item.variantId,
        });

        if (existingItem) {
          existingItem.quantity += item.quantity;
          await existingItem.save();
        } else {
          await CartItem.create({
            cartId: userCart._id,
            variantId: item.variantId,
            quantity: item.quantity,
            isBundle: item.isBundle,
            bundleData: item.bundleData,
          });
        }
      }

      // Delete guest cart
      await CartItem.deleteMany({ cartId: guestCart._id });
      await Cart.findByIdAndDelete(guestCart._id);

      return { success: true };
    }),

  // Validate coupon
  validateCoupon: publicProcedure
    .input(z.object({ code: z.string(), cartTotal: z.number() }))
    .mutation(async ({ input }) => {
      const { code, cartTotal } = input;

      const coupon = await Coupon.findOne({
        code: code.toUpperCase(),
        isActive: true,
      }).lean();

      if (!coupon) {
        return { valid: false, error: 'Invalid coupon code' };
      }

      // Check dates
      const now = new Date();
      if (coupon.validFrom && now < coupon.validFrom) {
        return { valid: false, error: 'Coupon not yet valid' };
      }
      if (coupon.validUntil && now > coupon.validUntil) {
        return { valid: false, error: 'Coupon expired' };
      }

      // Check usage limit
      if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
        return { valid: false, error: 'Coupon usage limit reached' };
      }

      // Check minimum order
      const minOrder = parseFloat(coupon.minimumOrderAmount?.toString() || '0');
      if (cartTotal < minOrder) {
        return { valid: false, error: `Minimum order ${minOrder} TL required` };
      }

      // Get discount value
      const discountValue = parseFloat(coupon.value?.toString() || '0');

      return {
        valid: true,
        coupon: {
          code: coupon.code,
          type: coupon.type === 'PERCENTAGE' ? 'percentage' : 'fixed',
          discountValue,
        },
      };
    }),
});

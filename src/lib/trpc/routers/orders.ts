import { z } from 'zod';
import { createTRPCRouter, publicProcedure, protectedProcedure, adminProcedure } from '../server';
import { Order, OrderItem, Payment, Shipment, Cart, CartItem, ProductVariant } from '@/lib/db/models';
import { TRPCError } from '@trpc/server';
import mongoose from 'mongoose';

// Type helpers for order items
interface OrderItemDoc {
  _id: mongoose.Types.ObjectId;
  orderId: mongoose.Types.ObjectId;
  unitPrice: mongoose.Types.Decimal128;
  totalPrice: mongoose.Types.Decimal128;
  quantity: number;
  name?: string;
  sku?: string;
}

// Generate order number
function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ZNS-${timestamp}-${random}`;
}

const addressSchema = z.object({
  title: z.string().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  fullName: z.string().optional(),
  phone: z.string().min(10),
  street: z.string().optional(),
  line1: z.string().optional(),
  line2: z.string().optional(),
  apartment: z.string().optional(),
  city: z.string().min(2),
  district: z.string().min(2),
  postalCode: z.string().min(5),
  country: z.string().default('TR'),
});

const orderItemSchema = z.object({
  productId: z.string(),
  variantId: z.string(),
  name: z.string(),
  sku: z.string(),
  quantity: z.number().min(1),
  unitPrice: z.number(),
  totalPrice: z.number(),
  isBundle: z.boolean().optional(),
  bundleData: z.any().optional(),
});

export const ordersRouter = createTRPCRouter({
  // Create order directly (from client cart store)
  create: publicProcedure
    .input(
      z.object({
        items: z.array(orderItemSchema),
        shippingAddress: addressSchema,
        billingAddress: addressSchema.optional(),
        shippingMethod: z.string().optional(),
        shippingCost: z.number().optional(),
        subtotal: z.number(),
        total: z.number(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session?.user?.id;
      const { items, shippingAddress, billingAddress, shippingCost = 0, total, notes } = input;

      if (items.length === 0) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'No items provided' });
      }

      // Calculate subtotal from items
      const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
      const taxRate = 0.20;
      const tax = subtotal * taxRate;

      // Create order
      const order = await Order.create({
        userId: userId || undefined,
        orderNumber: generateOrderNumber(),
        status: 'PENDING',
        subtotalTRY: subtotal,
        shippingTRY: shippingCost,
        taxTRY: tax,
        discountTRY: 0,
        totalTRY: total,
        shippingAddress: {
          fullName: shippingAddress.fullName || `${shippingAddress.firstName || ''} ${shippingAddress.lastName || ''}`.trim(),
          phone: shippingAddress.phone,
          line1: shippingAddress.street || shippingAddress.line1 || '',
          line2: shippingAddress.apartment || shippingAddress.line2,
          city: shippingAddress.city,
          district: shippingAddress.district,
          postalCode: shippingAddress.postalCode,
          country: shippingAddress.country,
        },
        billingAddress: billingAddress ? {
          fullName: billingAddress.fullName || `${billingAddress.firstName || ''} ${billingAddress.lastName || ''}`.trim(),
          phone: billingAddress.phone,
          line1: billingAddress.street || billingAddress.line1 || '',
          line2: billingAddress.apartment || billingAddress.line2,
          city: billingAddress.city,
          district: billingAddress.district,
          postalCode: billingAddress.postalCode,
          country: billingAddress.country,
        } : undefined,
        notes,
      });

      // Create order items
      for (const item of items) {
        await OrderItem.create({
          orderId: order._id,
          variantId: item.variantId,
          productSnapshot: {
            sku: item.sku,
            name: item.name,
          },
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          isBundle: item.isBundle,
          bundleData: item.bundleData,
        });
      }

      // Create payment record
      await Payment.create({
        orderId: order._id,
        provider: 'albaraka',
        status: 'PENDING',
        amount: total,
        currency: 'TRY',
      });

      // Create shipment record
      await Shipment.create({
        orderId: order._id,
        carrier: 'DHL',
        status: 'PREPARING',
      });

      return {
        orderId: order._id.toString(),
        orderNumber: order.orderNumber,
        total,
      };
    }),

  // Create order from server cart
  createFromCart: publicProcedure
    .input(
      z.object({
        sessionId: z.string().optional(),
        shippingAddress: addressSchema,
        billingAddress: addressSchema.optional(),
        sameBillingAddress: z.boolean().default(true),
        notes: z.string().optional(),
        guestEmail: z.string().email().optional(),
        guestPhone: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session?.user?.id;
      const { sessionId, shippingAddress, billingAddress, sameBillingAddress, notes, guestEmail, guestPhone } = input;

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

      const cartItems = await CartItem.find({ cartId: cart._id })
        .populate({
          path: 'variantId',
          populate: { path: 'productId' },
        })
        .lean();

      if (cartItems.length === 0) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Cart is empty' });
      }

      // Start transaction
      const session = await mongoose.startSession();
      session.startTransaction();

      try {
        // Calculate totals
        let subtotal = 0;
        const orderItems: {
          variantId: mongoose.Types.ObjectId;
          productSnapshot: { sku: string; name: string; image?: string };
          quantity: number;
          unitPrice: number;
          totalPrice: number;
          isBundle: boolean;
          bundleData?: object;
        }[] = [];

        for (const item of cartItems) {
          const variant = item.variantId as unknown as {
            _id: mongoose.Types.ObjectId;
            sku: string;
            priceTRY: { toString: () => string };
            productId: { nameTr: string };
            images: string[];
            stock: number;
            reservedStock: number;
          };

          const price = parseFloat(variant.priceTRY?.toString() || '0');
          const itemTotal = price * item.quantity;
          subtotal += itemTotal;

          // Check stock
          const availableStock = variant.stock - variant.reservedStock;
          if (availableStock < item.quantity) {
            throw new TRPCError({
              code: 'BAD_REQUEST',
              message: `Insufficient stock for ${variant.sku}`,
            });
          }

          // Reserve stock
          await ProductVariant.findByIdAndUpdate(
            variant._id,
            { $inc: { reservedStock: item.quantity } },
            { session }
          );

          orderItems.push({
            variantId: variant._id,
            productSnapshot: {
              sku: variant.sku,
              name: variant.productId.nameTr,
              image: variant.images?.[0],
            },
            quantity: item.quantity,
            unitPrice: price,
            totalPrice: itemTotal,
            isBundle: item.isBundle,
            bundleData: item.bundleData,
          });
        }

        // Calculate shipping (example: free over 500 TRY)
        const shippingCost = subtotal >= 500 ? 0 : 29.99;
        const taxRate = 0.20; // 20% KDV
        const tax = subtotal * taxRate;
        const total = subtotal + shippingCost + tax;

        // Create order
        const order = await Order.create(
          [
            {
              userId: userId || undefined,
              orderNumber: generateOrderNumber(),
              status: 'PENDING',
              subtotalTRY: subtotal,
              shippingTRY: shippingCost,
              taxTRY: tax,
              discountTRY: 0,
              totalTRY: total,
              shippingAddress,
              billingAddress: sameBillingAddress ? shippingAddress : billingAddress,
              notes,
              guestEmail,
              guestPhone,
              couponId: cart.couponId,
            },
          ],
          { session }
        );

        // Create order items
        for (const item of orderItems) {
          await OrderItem.create([{ ...item, orderId: order[0]._id }], { session });
        }

        // Create payment record
        await Payment.create(
          [
            {
              orderId: order[0]._id,
              provider: 'albaraka',
              status: 'PENDING',
              amount: total,
              currency: 'TRY',
            },
          ],
          { session }
        );

        // Create shipment record
        await Shipment.create(
          [
            {
              orderId: order[0]._id,
              carrier: 'DHL',
              status: 'PREPARING',
            },
          ],
          { session }
        );

        // Clear cart
        await CartItem.deleteMany({ cartId: cart._id }, { session });
        await Cart.findByIdAndDelete(cart._id, { session });

        await session.commitTransaction();

        return {
          orderId: order[0]._id.toString(),
          orderNumber: order[0].orderNumber,
          total,
        };
      } catch (error) {
        await session.abortTransaction();
        throw error;
      } finally {
        session.endSession();
      }
    }),

  // Get order by ID
  getById: protectedProcedure
    .input(z.object({ orderId: z.string() }))
    .query(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      const order = await Order.findOne({ _id: input.orderId, userId }).lean();

      if (!order) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Order not found' });
      }

      const items = await OrderItem.find({ orderId: order._id }).lean() as unknown as OrderItemDoc[];
      const payment = await Payment.findOne({ orderId: order._id }).lean();
      const shipment = await Shipment.findOne({ orderId: order._id }).lean();

      return {
        _id: order._id.toString(),
        orderNumber: order.orderNumber,
        status: order.status,
        subtotal: parseFloat(order.subtotalTRY.toString()),
        shipping: parseFloat(order.shippingTRY.toString()),
        tax: parseFloat(order.taxTRY.toString()),
        discount: parseFloat(order.discountTRY.toString()),
        total: parseFloat(order.totalTRY.toString()),
        shippingAddress: order.shippingAddress,
        createdAt: order.createdAt,
        items: items.map((item: OrderItemDoc) => ({
          _id: item._id.toString(),
          name: item.name,
          sku: item.sku,
          quantity: item.quantity,
          unitPrice: parseFloat(item.unitPrice.toString()),
          totalPrice: parseFloat(item.totalPrice.toString()),
        })),
        payment: payment
          ? {
              status: payment.status,
              paidAt: payment.paidAt,
            }
          : null,
        shipment: shipment
          ? {
              status: shipment.status,
              carrier: shipment.carrier,
              trackingNumber: shipment.trackingNumber,
              trackingUrl: shipment.trackingUrl,
              estimatedDelivery: shipment.estimatedDelivery,
            }
          : null,
      };
    }),

  // Get user's orders
  getMyOrders: protectedProcedure
    .input(z.object({ limit: z.number().default(10), cursor: z.string().optional() }))
    .query(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      const { limit, cursor } = input;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const query: any = { userId };
      if (cursor) {
        query._id = { $lt: cursor };
      }

      const orders = await Order.find(query)
        .sort({ createdAt: -1 })
        .limit(limit + 1)
        .lean();

      let nextCursor: string | undefined;
      if (orders.length > limit) {
        const nextItem = orders.pop();
        nextCursor = nextItem?._id.toString();
      }

      return {
        orders: orders.map((order: { _id: mongoose.Types.ObjectId; orderNumber: string; status: string; totalTRY: mongoose.Types.Decimal128; createdAt: Date }) => ({
          _id: order._id.toString(),
          orderNumber: order.orderNumber,
          status: order.status,
          total: parseFloat(order.totalTRY.toString()),
          createdAt: order.createdAt,
        })),
        nextCursor,
      };
    }),

  // Admin: Update order status
  updateStatus: adminProcedure
    .input(
      z.object({
        orderId: z.string(),
        status: z.enum([
          'PENDING',
          'CONFIRMED',
          'PROCESSING',
          'SHIPPED',
          'DELIVERED',
          'CANCELLED',
          'REFUNDED',
        ]),
      })
    )
    .mutation(async ({ input }) => {
      const { orderId, status } = input;

      await Order.findByIdAndUpdate(orderId, { status });

      return { success: true };
    }),

  // List orders for current user (simplified)
  list: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;

    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    interface OrderDoc {
      _id: { toString: () => string };
      orderNumber: string;
      status: string;
      totalTRY: { toString: () => string };
      createdAt: Date;
    }

    const ordersWithItems = await Promise.all(
      (orders as OrderDoc[]).map(async (order) => {
        const items = await OrderItem.find({ orderId: order._id }).lean();
        return {
          _id: order._id.toString(),
          orderNumber: order.orderNumber,
          status: order.status.toLowerCase(),
          total: parseFloat(order.totalTRY.toString()),
          createdAt: order.createdAt.toISOString(),
          items: items.map((item: { productSnapshot?: { name?: string }; quantity?: number; unitPrice?: { toString: () => string } }) => ({
            name: item.productSnapshot?.name || 'Unknown',
            quantity: item.quantity || 1,
            unitPrice: parseFloat(item.unitPrice?.toString() || '0'),
          })),
        };
      })
    );

    return ordersWithItems;
  }),
});

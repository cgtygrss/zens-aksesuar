import { z } from 'zod';
import { createTRPCRouter, protectedProcedure, publicProcedure } from '../server';
import { User, Address, Wishlist, Product } from '@/lib/db/models';
import { TRPCError } from '@trpc/server';
import bcrypt from 'bcryptjs';

export const userRouter = createTRPCRouter({
  // Get current user profile
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const user = await User.findById(ctx.session.user.id).lean();

    if (!user) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
    }

    return {
      _id: user._id.toString(),
      email: user.email,
      name: user.name,
      phone: user.phone,
      locale: user.locale,
      marketingConsent: user.marketingConsent,
    };
  }),

  // Update profile
  updateProfile: protectedProcedure
    .input(
      z.object({
        name: z.string().min(2).optional(),
        phone: z.string().optional(),
        locale: z.enum(['tr', 'en']).optional(),
        marketingConsent: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await User.findByIdAndUpdate(ctx.session.user.id, input);
      return { success: true };
    }),

  // Get addresses
  getAddresses: protectedProcedure.query(async ({ ctx }) => {
    interface AddressDoc {
      _id: { toString: () => string };
      title: string;
      firstName: string;
      lastName: string;
      phone: string;
      street: string;
      apartment?: string;
      city: string;
      district: string;
      postalCode: string;
      country: string;
      isDefault: boolean;
    }

    const addresses = await Address.find({ userId: ctx.session.user.id })
      .sort({ isDefault: -1, createdAt: -1 })
      .lean();

    return (addresses as AddressDoc[]).map((a) => ({
      _id: a._id.toString(),
      title: a.title,
      firstName: a.firstName,
      lastName: a.lastName,
      phone: a.phone,
      street: a.street,
      apartment: a.apartment,
      city: a.city,
      district: a.district,
      postalCode: a.postalCode,
      country: a.country,
      isDefault: a.isDefault,
    }));
  }),

  // Add address
  addAddress: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1),
        firstName: z.string().min(2),
        lastName: z.string().min(2),
        phone: z.string().min(10),
        street: z.string().min(5),
        apartment: z.string().optional(),
        city: z.string().min(2),
        district: z.string().min(2),
        postalCode: z.string().min(5),
        country: z.string().default('TR'),
        isDefault: z.boolean().default(false),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      // If this is the first address or set as default, unset other defaults
      if (input.isDefault) {
        await Address.updateMany({ userId }, { isDefault: false });
      }

      const existingCount = await Address.countDocuments({ userId });
      const isDefault = input.isDefault || existingCount === 0;

      const address = await Address.create({
        userId,
        ...input,
        isDefault,
      });

      return { id: address._id.toString() };
    }),

  // Update address
  updateAddress: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().min(1).optional(),
        firstName: z.string().min(2).optional(),
        lastName: z.string().min(2).optional(),
        phone: z.string().min(10).optional(),
        street: z.string().min(5).optional(),
        apartment: z.string().optional(),
        city: z.string().min(2).optional(),
        district: z.string().min(2).optional(),
        postalCode: z.string().min(5).optional(),
        isDefault: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;

      // Verify address belongs to user
      const address = await Address.findOne({
        _id: id,
        userId: ctx.session.user.id,
      });

      if (!address) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Address not found' });
      }

      if (data.isDefault) {
        await Address.updateMany({ userId: ctx.session.user.id }, { isDefault: false });
      }

      await Address.findByIdAndUpdate(id, data);
      return { success: true };
    }),

  // Delete address
  deleteAddress: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const address = await Address.findOne({
        _id: input.id,
        userId: ctx.session.user.id,
      });

      if (!address) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Address not found' });
      }

      await Address.findByIdAndDelete(input.id);

      // If deleted was default, set another as default
      if (address.isDefault) {
        const firstAddress = await Address.findOne({ userId: ctx.session.user.id });
        if (firstAddress) {
          firstAddress.isDefault = true;
          await firstAddress.save();
        }
      }

      return { success: true };
    }),

  // Get wishlist
  getWishlist: protectedProcedure.query(async ({ ctx }) => {
    interface WishlistItemDoc {
      _id: { toString: () => string };
      productId: {
        _id: { toString: () => string };
        slug: string;
        nameTr: string;
        nameEn: string;
        basePriceTRY?: { toString: () => string };
      };
      addedAt?: Date;
    }

    const wishlistItems = await Wishlist.find({ userId: ctx.session.user.id })
      .populate('productId')
      .sort({ addedAt: -1 })
      .lean() as unknown as WishlistItemDoc[];

    return {
      items: wishlistItems.map((item) => {
        const product = item.productId;

        return {
          _id: item._id.toString(),
          productId: product._id.toString(),
          product: {
            _id: product._id.toString(),
            slug: product.slug,
            name: product.nameTr,
            price: parseFloat(product.basePriceTRY?.toString() || '0'),
            sku: product.slug.toUpperCase(),
          },
          addedAt: item.addedAt,
        };
      }),
    };
  }),

  // Add to wishlist
  addToWishlist: protectedProcedure
    .input(z.object({ productId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const product = await Product.findById(input.productId);
      if (!product) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Product not found' });
      }

      await Wishlist.findOneAndUpdate(
        { userId: ctx.session.user.id, productId: input.productId },
        { userId: ctx.session.user.id, productId: input.productId },
        { upsert: true }
      );

      return { success: true };
    }),

  // Remove from wishlist
  removeFromWishlist: protectedProcedure
    .input(z.object({ productId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await Wishlist.findOneAndDelete({
        userId: ctx.session.user.id,
        productId: input.productId,
      });

      return { success: true };
    }),

  // Check if product is in wishlist
  isInWishlist: protectedProcedure
    .input(z.object({ productId: z.string() }))
    .query(async ({ ctx, input }) => {
      if (!input.productId) return { isInWishlist: false };
      
      const item = await Wishlist.findOne({
        userId: ctx.session.user.id,
        productId: input.productId,
      });

      return { isInWishlist: !!item };
    }),

  // Toggle wishlist (add if not exists, remove if exists)
  toggleWishlist: protectedProcedure
    .input(z.object({ productId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const existing = await Wishlist.findOne({
        userId: ctx.session.user.id,
        productId: input.productId,
      });

      if (existing) {
        await Wishlist.findByIdAndDelete(existing._id);
        return { added: false };
      } else {
        await Wishlist.create({
          userId: ctx.session.user.id,
          productId: input.productId,
        });
        return { added: true };
      }
    }),

  // Register new user
  register: publicProcedure
    .input(
      z.object({
        name: z.string().min(2),
        email: z.string().email(),
        password: z.string().min(6),
      })
    )
    .mutation(async ({ input }) => {
      const existingUser = await User.findOne({ email: input.email.toLowerCase() });
      
      if (existingUser) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'User already exists',
        });
      }

      const hashedPassword = await bcrypt.hash(input.password, 12);

      const user = await User.create({
        name: input.name,
        email: input.email.toLowerCase(),
        password: hashedPassword,
        role: 'customer',
      });

      return { id: user._id.toString() };
    }),

  // Change password
  changePassword: protectedProcedure
    .input(
      z.object({
        currentPassword: z.string().min(6),
        newPassword: z.string().min(6),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await User.findById(ctx.session.user.id);

      if (!user || !user.password) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found or no password set',
        });
      }

      const isValid = await bcrypt.compare(input.currentPassword, user.password);

      if (!isValid) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Current password is incorrect',
        });
      }

      const hashedPassword = await bcrypt.hash(input.newPassword, 12);
      await User.findByIdAndUpdate(ctx.session.user.id, { password: hashedPassword });

      return { success: true };
    }),

  // Set default address
  setDefaultAddress: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const address = await Address.findOne({
        _id: input.id,
        userId: ctx.session.user.id,
      });

      if (!address) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Address not found' });
      }

      await Address.updateMany({ userId: ctx.session.user.id }, { isDefault: false });
      await Address.findByIdAndUpdate(input.id, { isDefault: true });

      return { success: true };
    }),
});

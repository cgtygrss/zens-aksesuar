import { z } from 'zod';
import { createTRPCRouter, publicProcedure, adminProcedure } from '../server';
import { Product, ProductVariant, ProductImage } from '@/lib/db/models';
import mongoose from 'mongoose';

// Type helpers for lean queries
interface ProductDoc {
  _id: mongoose.Types.ObjectId;
  categoryId?: mongoose.Types.ObjectId;
  slug: string;
  nameTr: string;
  nameEn: string;
  descTr?: string;
  descEn?: string;
  shortDescTr?: string;
  shortDescEn?: string;
  basePriceTRY?: mongoose.Types.Decimal128;
  isFeatured?: boolean;
  isActive?: boolean;
  position?: number;
  createdAt: Date;
}

interface VariantDoc {
  _id: mongoose.Types.ObjectId;
  priceTRY?: mongoose.Types.Decimal128;
  sku?: string;
  stock?: number;
  nameTr?: string;
}

interface ImageDoc {
  _id: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  url: string;
}

export const productsRouter = createTRPCRouter({
  // Get all products with pagination
  getAll: publicProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(20),
        cursor: z.string().optional(),
        categoryId: z.string().optional(),
        search: z.string().optional(),
        locale: z.enum(['tr', 'en']).default('tr'),
        sort: z.enum(['newest', 'oldest', 'price-asc', 'price-desc']).default('newest'),
        featured: z.boolean().optional(),
      })
    )
    .query(async ({ input }) => {
      const { limit, cursor, categoryId, search, locale, sort, featured } = input;

      // Build query
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const query: any = { isActive: true };

      if (categoryId) {
        query.categoryId = categoryId;
      }

      if (featured !== undefined) {
        query.isFeatured = featured;
      }

      if (search) {
        const searchField = locale === 'tr' ? 'nameTr' : 'nameEn';
        query[searchField] = { $regex: search, $options: 'i' };
      }

      if (cursor) {
        query._id = { $lt: cursor };
      }

      // Build sort
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let sortOption: any = { createdAt: -1 };
      switch (sort) {
        case 'oldest':
          sortOption = { createdAt: 1 };
          break;
        case 'price-asc':
          sortOption = { basePriceTRY: 1 };
          break;
        case 'price-desc':
          sortOption = { basePriceTRY: -1 };
          break;
      }

      const products = await Product.find(query)
        .sort(sortOption)
        .limit(limit + 1)
        .populate('categoryId')
        .lean() as unknown as ProductDoc[];

      let nextCursor: string | undefined;
      if (products.length > limit) {
        const nextItem = products.pop();
        nextCursor = nextItem?._id.toString();
      }

      // Get first image for each product (position 0)
      const productIds = products.map((p) => p._id);
      const images = await ProductImage.find({
        productId: { $in: productIds },
        position: 0,
      }).lean() as unknown as ImageDoc[];

      const imageMap = new Map<string, ImageDoc>(
        images.map((img: ImageDoc) => [img.productId.toString(), img])
      );

      return {
        products: products.map((p: ProductDoc) => ({
          _id: p._id.toString(),
          slug: p.slug,
          categoryId: p.categoryId?.toString(),
          name: locale === 'tr' ? p.nameTr : p.nameEn,
          description: locale === 'tr' ? p.descTr : p.descEn,
          price: parseFloat(p.basePriceTRY?.toString() || '0'),
          isFeatured: p.isFeatured,
          createdAt: p.createdAt,
          image: imageMap.get(p._id.toString())?.url,
        })),
        nextCursor,
      };
    }),

  // Get single product by slug
  getBySlug: publicProcedure
    .input(z.object({ slug: z.string(), locale: z.enum(['tr', 'en']).default('tr') }))
    .query(async ({ input }) => {
      const product = await Product.findOne({ slug: input.slug, isActive: true })
        .populate('categoryId')
        .populate('jewelryTypeId')
        .lean() as unknown as ProductDoc | null;

      if (!product) {
        return null;
      }

      const variants = await ProductVariant.find({
        productId: product._id,
        isActive: true,
      })
        .populate('materialId')
        .lean() as unknown as VariantDoc[];

      const images = await ProductImage.find({ productId: product._id })
        .sort({ position: 1 })
        .lean() as unknown as ImageDoc[];

      return {
        _id: product._id.toString(),
        slug: product.slug,
        name: input.locale === 'tr' ? product.nameTr : product.nameEn,
        description: input.locale === 'tr' ? product.descTr : product.descEn,
        shortDescription: input.locale === 'tr' ? product.shortDescTr : product.shortDescEn,
        price: parseFloat(product.basePriceTRY?.toString() || '0'),
        slotType: (product as unknown as { slotType?: string }).slotType,
        variants: variants.map((v: VariantDoc) => ({
          _id: v._id.toString(),
          sku: v.sku,
          nameTr: v.nameTr,
          price: parseFloat(v.priceTRY?.toString() || '0'),
          stock: v.stock,
        })),
        images: images.map((img: ImageDoc) => ({
          _id: img._id.toString(),
          url: img.url,
        })),
      };
    }),

  // Get featured products
  getFeatured: publicProcedure
    .input(z.object({ locale: z.enum(['tr', 'en']).default('tr'), limit: z.number().default(8) }))
    .query(async ({ input }) => {
      const products = await Product.find({ isActive: true, isFeatured: true })
        .sort({ position: 1 })
        .limit(input.limit)
        .lean() as unknown as ProductDoc[];

      // Get first image for each product
      const productIds = products.map((p: ProductDoc) => p._id);
      const images = await ProductImage.find({
        productId: { $in: productIds },
        position: 0,
      }).lean() as unknown as ImageDoc[];

      const imageMap = new Map<string, ImageDoc>(images.map((img: ImageDoc) => [img.productId.toString(), img]));

      return products.map((p: ProductDoc) => ({
        _id: p._id.toString(),
        slug: p.slug,
        name: input.locale === 'tr' ? p.nameTr : p.nameEn,
        price: parseFloat(p.basePriceTRY?.toString() || '0'),
        image: imageMap.get(p._id.toString())?.url,
      }));
    }),

  // Admin: Create product
  create: adminProcedure
    .input(
      z.object({
        categoryId: z.string(),
        sku: z.string(),
        slug: z.string(),
        nameEn: z.string(),
        nameTr: z.string(),
        descEn: z.string().optional(),
        descTr: z.string().optional(),
        basePriceTRY: z.number().positive(),
        slotType: z.string().default('NONE'),
        tags: z.array(z.string()).default([]),
        isFeatured: z.boolean().default(false),
      })
    )
    .mutation(async ({ input }) => {
      const product = await Product.create({
        ...input,
        basePriceTRY: input.basePriceTRY,
      });
      return { id: product._id.toString() };
    }),
});

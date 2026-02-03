import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from '../server';
import { Product, ProductVariant, JewelryType, CompatibilityRule, Material, type ISlotConfig } from '@/lib/db/models';
import { TRPCError } from '@trpc/server';
import mongoose from 'mongoose';

// Type helpers for lean queries
interface JewelryTypeDoc {
  _id: mongoose.Types.ObjectId;
  slug: string;
  nameTr: string;
  nameEn: string;
  descTr?: string;
  descEn?: string;
  icon?: string;
  slots: ISlotConfig[];
  requiredSlots?: string[];
}

interface ProductDoc {
  _id: mongoose.Types.ObjectId;
  slug: string;
  sku: string;
  nameTr: string;
  nameEn: string;
  basePriceTRY?: mongoose.Types.Decimal128;
  slotType?: string;
  tags?: string[];
}

interface MaterialDoc {
  _id: mongoose.Types.ObjectId;
  code: string;
  nameTr: string;
  nameEn: string;
  color?: string;
  priceMultiplier?: mongoose.Types.Decimal128;
}

interface VariantDoc {
  _id: mongoose.Types.ObjectId;
  priceTRY?: mongoose.Types.Decimal128;
}

export const builderRouter = createTRPCRouter({
  // Get jewelry types for builder
  getJewelryTypes: publicProcedure
    .input(z.object({ locale: z.enum(['tr', 'en']).default('tr') }))
    .query(async ({ input }) => {
      const types = await JewelryType.find({ isActive: true })
        .sort({ position: 1 })
        .lean() as unknown as JewelryTypeDoc[];

      return types.map((t: JewelryTypeDoc) => ({
        _id: t._id.toString(),
        slug: t.slug,
        name: input.locale === 'tr' ? t.nameTr : t.nameEn,
        description: input.locale === 'tr' ? t.descTr : t.descEn,
        icon: t.icon,
        slots: t.slots,
        requiredSlots: t.requiredSlots,
      }));
    }),

  // Get products for a slot type
  getProductsForSlot: publicProcedure
    .input(
      z.object({
        slotType: z.string(),
        locale: z.enum(['tr', 'en']).default('tr'),
      })
    )
    .query(async ({ input }) => {
      const products = await Product.find({
        slotType: input.slotType,
        isActive: true,
      })
        .sort({ position: 1 })
        .lean() as unknown as ProductDoc[];

      return products.map((p: ProductDoc) => ({
        _id: p._id.toString(),
        slug: p.slug,
        sku: p.sku,
        name: input.locale === 'tr' ? p.nameTr : p.nameEn,
        price: parseFloat(p.basePriceTRY?.toString() || '0'),
        slotType: p.slotType,
        tags: p.tags,
      }));
    }),

  // Get materials
  getMaterials: publicProcedure
    .input(z.object({ locale: z.enum(['tr', 'en']).default('tr') }))
    .query(async ({ input }) => {
      const materials = await Material.find({ isActive: true }).lean() as unknown as MaterialDoc[];

      return materials.map((m: MaterialDoc) => ({
        _id: m._id.toString(),
        code: m.code,
        name: input.locale === 'tr' ? m.nameTr : m.nameEn,
        color: m.color,
        priceMultiplier: parseFloat(m.priceMultiplier?.toString() || '1'),
      }));
    }),

  // Check compatibility between selected items
  checkCompatibility: publicProcedure
    .input(
      z.object({
        selectedProductIds: z.array(z.string()),
        materialCode: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      const { selectedProductIds, materialCode } = input;

      // Get selected products
      const products = await Product.find({
        _id: { $in: selectedProductIds },
      }).lean();

      // Get all active compatibility rules
      const rules = await CompatibilityRule.find({ isActive: true })
        .sort({ priority: -1 })
        .lean();

      const issues: { type: string; message: string; productIds: string[] }[] = [];
      const recommendations: { type: string; message: string; productIds?: string[] }[] = [];

      // Check each rule against selected products
      for (const rule of rules) {
        let sourceMatched = false;
        let targetMatched = false;
        const matchedSourceIds: string[] = [];
        const matchedTargetIds: string[] = [];

        for (const product of products) {
          // Check if product matches source
          if (rule.sourceType === 'PRODUCT' && product._id.toString() === rule.sourceId) {
            sourceMatched = true;
            matchedSourceIds.push(product._id.toString());
          } else if (rule.sourceType === 'CATEGORY' && product.categoryId?.toString() === rule.sourceId) {
            sourceMatched = true;
            matchedSourceIds.push(product._id.toString());
          } else if (rule.sourceType === 'TAG' && product.tags.includes(rule.sourceId)) {
            sourceMatched = true;
            matchedSourceIds.push(product._id.toString());
          } else if (rule.sourceType === 'SLOT' && product.slotType === rule.sourceId) {
            sourceMatched = true;
            matchedSourceIds.push(product._id.toString());
          } else if (rule.sourceType === 'MATERIAL' && materialCode === rule.sourceId) {
            sourceMatched = true;
          }

          // Check if product matches target
          if (rule.targetType === 'PRODUCT' && product._id.toString() === rule.targetId) {
            targetMatched = true;
            matchedTargetIds.push(product._id.toString());
          } else if (rule.targetType === 'CATEGORY' && product.categoryId?.toString() === rule.targetId) {
            targetMatched = true;
            matchedTargetIds.push(product._id.toString());
          } else if (rule.targetType === 'TAG' && product.tags.includes(rule.targetId)) {
            targetMatched = true;
            matchedTargetIds.push(product._id.toString());
          } else if (rule.targetType === 'SLOT' && product.slotType === rule.targetId) {
            targetMatched = true;
            matchedTargetIds.push(product._id.toString());
          } else if (rule.targetType === 'MATERIAL' && materialCode === rule.targetId) {
            targetMatched = true;
          }
        }

        // Apply rule
        if (rule.ruleType === 'INCOMPATIBLE' && sourceMatched && targetMatched) {
          issues.push({
            type: 'INCOMPATIBLE',
            message: rule.description || `${rule.name}: These items cannot be combined`,
            productIds: [...matchedSourceIds, ...matchedTargetIds],
          });
        }

        if (rule.ruleType === 'REQUIRES' && sourceMatched && !targetMatched) {
          issues.push({
            type: 'REQUIRES',
            message: rule.description || `${rule.name}: A required component is missing`,
            productIds: matchedSourceIds,
          });
        }

        if (rule.ruleType === 'RECOMMENDED' && sourceMatched && !targetMatched) {
          recommendations.push({
            type: 'RECOMMENDED',
            message: rule.description || `${rule.name}: Consider adding this component`,
          });
        }
      }

      return {
        isValid: issues.length === 0,
        issues,
        recommendations,
      };
    }),

  // Calculate price for a composition
  calculatePrice: publicProcedure
    .input(
      z.object({
        selectedVariantIds: z.array(z.string()),
      })
    )
    .query(async ({ input }) => {
      const variants = await ProductVariant.find({
        _id: { $in: input.selectedVariantIds },
        isActive: true,
      }).lean() as unknown as VariantDoc[];

      const subtotal = variants.reduce((sum: number, v: VariantDoc) => {
        return sum + parseFloat(v.priceTRY?.toString() || '0');
      }, 0);

      return {
        subtotal,
        items: variants.map((v: VariantDoc) => ({
          variantId: v._id.toString(),
          price: parseFloat(v.priceTRY?.toString() || '0'),
        })),
      };
    }),

  // Create a composition bundle
  createBundle: publicProcedure
    .input(
      z.object({
        jewelryTypeId: z.string(),
        baseProductId: z.string(),
        componentIds: z.array(z.string()),
        previewImage: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { jewelryTypeId, baseProductId, componentIds } = input;

      // Validate jewelry type
      const jewelryType = await JewelryType.findById(jewelryTypeId);
      if (!jewelryType) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Jewelry type not found' });
      }

      // Validate all products exist and are active
      const allProductIds = [baseProductId, ...componentIds];
      const products = await Product.find({
        _id: { $in: allProductIds },
        isActive: true,
      });

      if (products.length !== allProductIds.length) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Some products are invalid or inactive' });
      }

      // Get default variants for each product
      const variants = await ProductVariant.find({
        productId: { $in: allProductIds },
        isDefault: true,
        isActive: true,
      }).lean() as unknown as VariantDoc[];

      if (variants.length !== allProductIds.length) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Some products do not have available variants' });
      }

      // Calculate total price
      const totalPrice = variants.reduce((sum: number, v: VariantDoc) => {
        return sum + parseFloat(v.priceTRY?.toString() || '0');
      }, 0);

      return {
        bundleData: {
          jewelryTypeId,
          baseProductId,
          componentIds,
          previewImage: input.previewImage,
        },
        variants: variants.map((v: VariantDoc) => v._id.toString()),
        totalPrice,
      };
    }),
});

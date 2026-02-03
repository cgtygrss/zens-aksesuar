import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from '../server';
import { Category } from '@/lib/db/models';
import mongoose from 'mongoose';

// Type helper for lean queries
interface CategoryDoc {
  _id: mongoose.Types.ObjectId;
  slug: string;
  nameTr: string;
  nameEn: string;
  descTr?: string;
  descEn?: string;
  image?: string;
  parentId?: mongoose.Types.ObjectId;
  position?: number;
  isActive?: boolean;
}

interface CategoryNode {
  _id: string;
  slug: string;
  name: string;
  parentId?: string;
  children: CategoryNode[];
}

export const categoriesRouter = createTRPCRouter({
  // Get all categories
  getAll: publicProcedure
    .input(z.object({ locale: z.enum(['tr', 'en']).default('tr') }))
    .query(async ({ input }) => {
      const categories = await Category.find({ isActive: true })
        .sort({ position: 1 })
        .lean() as CategoryDoc[];

      return categories.map((cat: CategoryDoc) => ({
        _id: cat._id.toString(),
        slug: cat.slug,
        name: input.locale === 'tr' ? cat.nameTr : cat.nameEn,
        description: input.locale === 'tr' ? cat.descTr : cat.descEn,
        image: cat.image,
        parentId: cat.parentId?.toString(),
      }));
    }),

  // Get category by slug
  getBySlug: publicProcedure
    .input(z.object({ slug: z.string(), locale: z.enum(['tr', 'en']).default('tr') }))
    .query(async ({ input }) => {
      const category = await Category.findOne({ slug: input.slug, isActive: true }).lean() as CategoryDoc | null;

      if (!category) {
        return null;
      }

      // Get child categories
      const children = await Category.find({
        parentId: category._id,
        isActive: true,
      })
        .sort({ position: 1 })
        .lean() as CategoryDoc[];

      return {
        _id: category._id.toString(),
        slug: category.slug,
        name: input.locale === 'tr' ? category.nameTr : category.nameEn,
        description: input.locale === 'tr' ? category.descTr : category.descEn,
        image: category.image,
        children: children.map((c: CategoryDoc) => ({
          _id: c._id.toString(),
          slug: c.slug,
          name: input.locale === 'tr' ? c.nameTr : c.nameEn,
        })),
      };
    }),

  // Get category tree (nested structure)
  getTree: publicProcedure
    .input(z.object({ locale: z.enum(['tr', 'en']).default('tr') }))
    .query(async ({ input }) => {
      const categories = await Category.find({ isActive: true })
        .sort({ position: 1 })
        .lean() as CategoryDoc[];

      // Build tree structure
      const categoryMap = new Map<string, CategoryNode>(
        categories.map((cat: CategoryDoc) => [
          cat._id.toString(),
          {
            _id: cat._id.toString(),
            slug: cat.slug,
            name: input.locale === 'tr' ? cat.nameTr : cat.nameEn,
            parentId: cat.parentId?.toString(),
            children: [] as CategoryNode[],
          },
        ])
      );

      const tree: CategoryNode[] = [];

      categoryMap.forEach((cat: CategoryNode) => {
        if (cat.parentId) {
          const parent = categoryMap.get(cat.parentId);
          if (parent) {
            parent.children.push(cat);
          }
        } else {
          tree.push(cat);
        }
      });

      return tree;
    }),
});

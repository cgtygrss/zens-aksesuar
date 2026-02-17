/**
 * Trendyol tRPC Router
 * Admin endpoints for managing Trendyol marketplace integration
 */

import { z } from 'zod';
import { createTRPCRouter, adminProcedure } from '../server';
import { TrendyolSyncService, SyncServiceConfig } from '@/lib/marketplace/trendyol/service';
import {
  TrendyolProductSync,
  TrendyolOrderSync,
  TrendyolCategoryMapping,
  TrendyolBrand,
  TrendyolBatchOperation,
} from '@/lib/marketplace/trendyol/models';
import { TRPCError } from '@trpc/server';

// ============================================
// Service Instance Management
// ============================================

let syncServiceInstance: TrendyolSyncService | null = null;

function getSyncService(): TrendyolSyncService {
  if (!syncServiceInstance) {
    // Load config from environment variables
    // API URLs: production = apigw.trendyol.com, stage = stageapigw.trendyol.com
    const environment = (process.env.TRENDYOL_ENVIRONMENT || 'production') as 'production' | 'stage';
    
    const config: SyncServiceConfig = {
      apiKey: process.env.TRENDYOL_API_KEY!,
      apiSecret: process.env.TRENDYOL_API_SECRET!,
      supplierId: process.env.TRENDYOL_SUPPLIER_ID!,
      environment,
      integratorName: process.env.TRENDYOL_INTEGRATOR_NAME || 'SelfIntegration',
      defaultBrandId: parseInt(process.env.TRENDYOL_DEFAULT_BRAND_ID || '0'),
      defaultVatRate: parseInt(process.env.TRENDYOL_DEFAULT_VAT_RATE || '20') as 0 | 1 | 10 | 20,
      defaultCargoCompanyId: parseInt(process.env.TRENDYOL_CARGO_COMPANY_ID || '0'),
      defaultShipmentAddressId: parseInt(process.env.TRENDYOL_SHIPMENT_ADDRESS_ID || '0'),
      defaultReturningAddressId: parseInt(process.env.TRENDYOL_RETURNING_ADDRESS_ID || '0'),
      currencyType: 'TRY',
      imageUrlPrefix: process.env.TRENDYOL_IMAGE_URL_PREFIX,
      batchSize: 100,
      syncIntervalMs: 300000,
      orderPollingIntervalMs: 60000,
    };

    if (!config.apiKey || !config.apiSecret || !config.supplierId) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Trendyol API credentials not configured',
      });
    }

    syncServiceInstance = new TrendyolSyncService(config);
  }
  return syncServiceInstance;
}

// ============================================
// Router Definition
// ============================================

export const trendyolRouter = createTRPCRouter({
  // ----------------------------------------
  // Stats & Status
  // ----------------------------------------

  getStats: adminProcedure.query(async () => {
    const service = getSyncService();
    return service.getSyncStats();
  }),

  // ----------------------------------------
  // Product Sync Operations
  // ----------------------------------------

  registerAllProducts: adminProcedure.mutation(async () => {
    const service = getSyncService();
    const count = await service.registerAllProductsForSync();
    return { registered: count };
  }),

  registerProduct: adminProcedure
    .input(
      z.object({
        productId: z.string(),
        variantId: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const service = getSyncService();
      const mongoose = await import('mongoose');
      const record = await service.registerProductForSync(
        new mongoose.Types.ObjectId(input.productId),
        input.variantId ? new mongoose.Types.ObjectId(input.variantId) : undefined
      );
      return { syncId: record._id.toString(), barcode: record.trendyolBarcode };
    }),

  syncPendingProducts: adminProcedure.mutation(async () => {
    const service = getSyncService();
    const result = await service.syncPendingProducts();
    return { batchId: result?.batchRequestId, status: result?.status };
  }),

  syncPriceAndStock: adminProcedure.mutation(async () => {
    const service = getSyncService();
    await service.syncPriceAndStock();
    return { success: true };
  }),

  retryFailedProducts: adminProcedure.mutation(async () => {
    const service = getSyncService();
    const count = await service.retryFailedProducts();
    return { retried: count };
  }),

  // ----------------------------------------
  // Product Sync Records
  // ----------------------------------------

  getProductSyncRecords: adminProcedure
    .input(
      z.object({
        page: z.number().default(0),
        limit: z.number().default(50),
        status: z.enum(['pending', 'syncing', 'synced', 'failed']).optional(),
        search: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      const query: Record<string, unknown> = {};

      if (input.status) {
        query.syncStatus = input.status;
      }

      if (input.search) {
        query.$or = [
          { trendyolBarcode: { $regex: input.search, $options: 'i' } },
          { trendyolStockCode: { $regex: input.search, $options: 'i' } },
        ];
      }

      const [records, total] = await Promise.all([
        TrendyolProductSync.find(query)
          .sort({ updatedAt: -1 })
          .skip(input.page * input.limit)
          .limit(input.limit)
          .populate('productId', 'nameTr nameEn sku')
          .populate('variantId', 'nameTr nameEn sku')
          .lean(),
        TrendyolProductSync.countDocuments(query),
      ]);

      return {
        records,
        total,
        page: input.page,
        totalPages: Math.ceil(total / input.limit),
      };
    }),

  // ----------------------------------------
  // Order Operations
  // ----------------------------------------

  pollOrders: adminProcedure.mutation(async () => {
    const service = getSyncService();
    const orders = await service.pollNewOrders();
    return { fetched: orders.length };
  }),

  getOrderSyncRecords: adminProcedure
    .input(
      z.object({
        page: z.number().default(0),
        limit: z.number().default(50),
        status: z.enum(['pending', 'processing', 'synced', 'failed']).optional(),
        trendyolStatus: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      const query: Record<string, unknown> = {};

      if (input.status) {
        query.syncStatus = input.status;
      }

      if (input.trendyolStatus) {
        query.trendyolStatus = input.trendyolStatus;
      }

      const [records, total] = await Promise.all([
        TrendyolOrderSync.find(query)
          .sort({ createdAt: -1 })
          .skip(input.page * input.limit)
          .limit(input.limit)
          .populate('orderId')
          .lean(),
        TrendyolOrderSync.countDocuments(query),
      ]);

      return {
        records,
        total,
        page: input.page,
        totalPages: Math.ceil(total / input.limit),
      };
    }),

  markOrderAsPicking: adminProcedure
    .input(z.object({ orderNumber: z.string() }))
    .mutation(async ({ input }) => {
      const service = getSyncService();
      await service.markOrderAsPicking(input.orderNumber);
      return { success: true };
    }),

  markOrderAsInvoiced: adminProcedure
    .input(z.object({ orderNumber: z.string() }))
    .mutation(async ({ input }) => {
      const service = getSyncService();
      await service.markOrderAsInvoiced(input.orderNumber);
      return { success: true };
    }),

  shipOrder: adminProcedure
    .input(
      z.object({
        orderNumber: z.string(),
        trackingNumber: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const service = getSyncService();
      await service.shipOrder(input.orderNumber, input.trackingNumber);
      return { success: true };
    }),

  // ----------------------------------------
  // Category Mapping
  // ----------------------------------------

  getCategoryMappings: adminProcedure.query(async () => {
    const mappings = await TrendyolCategoryMapping.find()
      .populate('localCategoryId', 'nameEn nameTr slug')
      .lean();
    return mappings;
  }),

  createCategoryMapping: adminProcedure
    .input(
      z.object({
        localCategoryId: z.string(),
        trendyolCategoryId: z.number(),
        trendyolCategoryName: z.string(),
        trendyolCategoryPath: z.string().optional(),
        attributeMapping: z.record(z.string(), z.union([z.number(), z.string()])).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const mongoose = await import('mongoose');
      const mapping = new TrendyolCategoryMapping({
        localCategoryId: new mongoose.Types.ObjectId(input.localCategoryId),
        trendyolCategoryId: input.trendyolCategoryId,
        trendyolCategoryName: input.trendyolCategoryName,
        trendyolCategoryPath: input.trendyolCategoryPath,
        attributeMapping: input.attributeMapping || {},
        isActive: true,
      });
      await mapping.save();
      return { id: mapping._id.toString() };
    }),

  updateCategoryMapping: adminProcedure
    .input(
      z.object({
        id: z.string(),
        trendyolCategoryId: z.number().optional(),
        trendyolCategoryName: z.string().optional(),
        attributeMapping: z.record(z.string(), z.union([z.number(), z.string()])).optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...updates } = input;
      await TrendyolCategoryMapping.findByIdAndUpdate(id, updates);
      return { success: true };
    }),

  // ----------------------------------------
  // Trendyol API Direct Access
  // ----------------------------------------

  getTrendyolCategories: adminProcedure.query(async () => {
    const service = getSyncService();
    return service.getClient().getCategories();
  }),

  getTrendyolCategoryAttributes: adminProcedure
    .input(z.object({ categoryId: z.number() }))
    .query(async ({ input }) => {
      const service = getSyncService();
      return service.getClient().getCategoryAttributes(input.categoryId);
    }),

  searchTrendyolBrand: adminProcedure
    .input(z.object({ name: z.string() }))
    .query(async ({ input }) => {
      const service = getSyncService();
      return service.getClient().searchBrand(input.name);
    }),

  getTrendyolCargoCompanies: adminProcedure.query(async () => {
    const service = getSyncService();
    return service.getClient().getCargoCompanies();
  }),

  getTrendyolAddresses: adminProcedure.query(async () => {
    const service = getSyncService();
    return service.getClient().getSupplierAddresses();
  }),

  // ----------------------------------------
  // Batch Operations
  // ----------------------------------------

  getBatchOperations: adminProcedure
    .input(
      z.object({
        page: z.number().default(0),
        limit: z.number().default(20),
        status: z.enum(['IN_PROGRESS', 'COMPLETED', 'FAILED']).optional(),
      })
    )
    .query(async ({ input }) => {
      const query: Record<string, unknown> = {};

      if (input.status) {
        query.status = input.status;
      }

      const [batches, total] = await Promise.all([
        TrendyolBatchOperation.find(query)
          .sort({ createdAt: -1 })
          .skip(input.page * input.limit)
          .limit(input.limit)
          .lean(),
        TrendyolBatchOperation.countDocuments(query),
      ]);

      return {
        batches,
        total,
        page: input.page,
        totalPages: Math.ceil(total / input.limit),
      };
    }),

  checkBatchStatus: adminProcedure
    .input(z.object({ batchRequestId: z.string() }))
    .mutation(async ({ input }) => {
      const service = getSyncService();
      await service.processBatchResult(input.batchRequestId);
      const batch = await TrendyolBatchOperation.findOne({
        batchRequestId: input.batchRequestId,
      }).lean();
      return batch;
    }),

  // ----------------------------------------
  // Sync Service Control
  // ----------------------------------------

  startAutoSync: adminProcedure.mutation(() => {
    const service = getSyncService();
    service.startSync();
    return { success: true, message: 'Auto sync started' };
  }),

  stopAutoSync: adminProcedure.mutation(() => {
    const service = getSyncService();
    service.stopSync();
    return { success: true, message: 'Auto sync stopped' };
  }),

  // ----------------------------------------
  // Brand Management
  // ----------------------------------------

  saveBrand: adminProcedure
    .input(
      z.object({
        trendyolBrandId: z.number(),
        name: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      await TrendyolBrand.findOneAndUpdate(
        { trendyolBrandId: input.trendyolBrandId },
        { name: input.name, isActive: true },
        { upsert: true }
      );
      return { success: true };
    }),

  getSavedBrands: adminProcedure.query(async () => {
    return TrendyolBrand.find({ isActive: true }).lean();
  }),
});

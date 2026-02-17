/**
 * Trendyol Sync Service
 * Handles synchronization between local database and Trendyol marketplace
 */

import mongoose from 'mongoose';
import { TrendyolClient } from './client';
import {
  TrendyolProductSync,
  TrendyolOrderSync,
  TrendyolCategoryMapping,
  TrendyolBatchOperation,
  ITrendyolProductSync,
  ITrendyolOrderSync,
} from './models';
import {
  TrendyolConfig,
  TrendyolProductItem,
  TrendyolProductCreateRequest,
  TrendyolProductUpdateRequest,
  TrendyolPriceAndInventoryItem,
  TrendyolOrder,
  TrendyolBatchStatusResponse,
} from './types';
import { Product } from '@/lib/db/models/product';
import { ProductVariant } from '@/lib/db/models/product-variant';
import { ProductImage } from '@/lib/db/models/product-image';
import { Order } from '@/lib/db/models/order';

// ============================================
// Configuration
// ============================================

export interface SyncServiceConfig extends TrendyolConfig {
  defaultBrandId: number;
  defaultVatRate: number;
  defaultCargoCompanyId: number;
  defaultShipmentAddressId: number;
  defaultReturningAddressId: number;
  currencyType: 'TRY' | 'USD' | 'EUR';
  imageUrlPrefix?: string;
  batchSize: number;
  syncIntervalMs: number;
  orderPollingIntervalMs: number;
}

// ============================================
// Sync Service Class
// ============================================

export class TrendyolSyncService {
  private readonly client: TrendyolClient;
  private readonly config: SyncServiceConfig;
  private isRunning: boolean = false;
  private syncTimer?: NodeJS.Timeout;
  private orderTimer?: NodeJS.Timeout;

  constructor(config: SyncServiceConfig) {
    this.config = {
      ...config,
      batchSize: config.batchSize || 100,
      syncIntervalMs: config.syncIntervalMs || 300000, // 5 minutes
      orderPollingIntervalMs: config.orderPollingIntervalMs || 60000, // 1 minute
      currencyType: config.currencyType || 'TRY',
      defaultVatRate: config.defaultVatRate || 20,
    };
    this.client = new TrendyolClient(config);
  }

  // ----------------------------------------
  // Lifecycle Methods
  // ----------------------------------------

  /**
   * Start automatic sync (products & orders)
   */
  startSync(): void {
    if (this.isRunning) {
      console.log('[Trendyol] Sync already running');
      return;
    }

    this.isRunning = true;
    console.log('[Trendyol] Starting sync service...');

    // Initial sync
    this.syncPendingProducts().catch(console.error);
    this.pollNewOrders().catch(console.error);

    // Set up intervals
    this.syncTimer = setInterval(() => {
      this.syncPendingProducts().catch(console.error);
      this.syncPriceAndStock().catch(console.error);
    }, this.config.syncIntervalMs);

    this.orderTimer = setInterval(() => {
      this.pollNewOrders().catch(console.error);
    }, this.config.orderPollingIntervalMs);
  }

  /**
   * Stop automatic sync
   */
  stopSync(): void {
    this.isRunning = false;
    if (this.syncTimer) clearInterval(this.syncTimer);
    if (this.orderTimer) clearInterval(this.orderTimer);
    console.log('[Trendyol] Sync service stopped');
  }

  // ----------------------------------------
  // Product Sync - Create
  // ----------------------------------------

  /**
   * Register a product for Trendyol sync
   */
  async registerProductForSync(
    productId: mongoose.Types.ObjectId,
    variantId?: mongoose.Types.ObjectId
  ): Promise<ITrendyolProductSync> {
    const product = await Product.findById(productId);
    if (!product) {
      throw new Error(`Product not found: ${productId}`);
    }

    const variant = variantId
      ? await ProductVariant.findById(variantId)
      : await ProductVariant.findOne({ productId, isDefault: true });

    const barcode = variant?.sku || product.sku;
    const stockCode = `ZENS-${barcode}`;

    // Check if already registered
    const existing = await TrendyolProductSync.findOne({ trendyolBarcode: barcode });
    if (existing) {
      return existing;
    }

    const syncRecord = new TrendyolProductSync({
      productId,
      variantId: variant?._id,
      trendyolBarcode: barcode,
      trendyolStockCode: stockCode,
      syncStatus: 'pending',
      errorCount: 0,
    });

    await syncRecord.save();
    return syncRecord;
  }

  /**
   * Register all active products for sync
   */
  async registerAllProductsForSync(): Promise<number> {
    const products = await Product.find({ isActive: true });
    let count = 0;

    for (const product of products) {
      const variants = await ProductVariant.find({
        productId: product._id,
        isActive: true,
      });

      if (variants.length === 0) {
        // Product without variants
        await this.registerProductForSync(product._id);
        count++;
      } else {
        // Register each variant separately
        for (const variant of variants) {
          await this.registerProductForSync(product._id, variant._id);
          count++;
        }
      }
    }

    console.log(`[Trendyol] Registered ${count} products for sync`);
    return count;
  }

  /**
   * Sync pending products to Trendyol
   */
  async syncPendingProducts(): Promise<TrendyolBatchStatusResponse | null> {
    const pendingRecords = await TrendyolProductSync.find({
      syncStatus: 'pending',
      errorCount: { $lt: 3 }, // Skip products with too many errors
    }).limit(this.config.batchSize);

    if (pendingRecords.length === 0) {
      return null;
    }

    console.log(`[Trendyol] Syncing ${pendingRecords.length} pending products...`);

    const items: TrendyolProductItem[] = [];

    for (const record of pendingRecords) {
      try {
        const item = await this.buildTrendyolProduct(record);
        if (item) {
          items.push(item);
          record.syncStatus = 'syncing';
          record.lastSyncAttempt = new Date();
          await record.save();
        }
      } catch (error) {
        console.error(`[Trendyol] Error building product ${record.trendyolBarcode}:`, error);
        record.syncStatus = 'failed';
        record.lastError = (error as Error).message;
        record.errorCount += 1;
        record.lastSyncAttempt = new Date();
        await record.save();
      }
    }

    if (items.length === 0) {
      return null;
    }

    try {
      const request: TrendyolProductCreateRequest = { items };
      const response = await this.client.createProducts(request);

      // Track batch operation
      await this.trackBatchOperation(response.batchRequestId, 'create_product', items);

      // Update records with batch ID
      await TrendyolProductSync.updateMany(
        { trendyolBarcode: { $in: items.map((i) => i.barcode) } },
        {
          lastBatchId: response.batchRequestId,
          batchStatus: 'IN_PROGRESS',
        }
      );

      return await this.client.waitForBatch(response.batchRequestId);
    } catch (error) {
      console.error('[Trendyol] Error creating products:', error);
      await TrendyolProductSync.updateMany(
        { trendyolBarcode: { $in: items.map((i) => i.barcode) } },
        {
          syncStatus: 'failed',
          lastError: (error as Error).message,
          $inc: { errorCount: 1 },
        }
      );
      throw error;
    }
  }

  /**
   * Build Trendyol product item from local data
   */
  private async buildTrendyolProduct(
    record: ITrendyolProductSync
  ): Promise<TrendyolProductItem | null> {
    const product = await Product.findById(record.productId);
    if (!product || !product.isActive) {
      return null;
    }

    const variant = record.variantId
      ? await ProductVariant.findById(record.variantId)
      : null;

    const images = await ProductImage.find({
      productId: product._id,
      variantId: variant?._id,
      isActive: true,
    })
      .sort({ position: 1 })
      .limit(8);

    // Get category mapping
    const categoryMapping = await TrendyolCategoryMapping.findOne({
      localCategoryId: product.categoryId,
      isActive: true,
    });

    if (!categoryMapping) {
      throw new Error(`No Trendyol category mapping for category: ${product.categoryId}`);
    }

    const price = variant
      ? parseFloat(variant.priceTRY?.toString() || '0')
      : parseFloat(product.basePriceTRY?.toString() || '0');

    const stock = variant?.stock || 0;

    const imageUrls = images.map((img) =>
      this.config.imageUrlPrefix
        ? `${this.config.imageUrlPrefix}${img.url}`
        : img.url
    );

    // Build attributes if mapping exists
    const attributes: Array<{ attributeId: number; attributeValueId?: number; customAttributeValue?: string }> = [];
    
    if (categoryMapping.attributeMapping) {
      Object.entries(categoryMapping.attributeMapping).forEach(([key, value]) => {
        if (typeof value === 'number') {
          attributes.push({ attributeId: parseInt(key), attributeValueId: value });
        } else if (typeof value === 'string') {
          attributes.push({ attributeId: parseInt(key), customAttributeValue: value });
        }
      });
    }

    return {
      barcode: record.trendyolBarcode,
      title: product.nameTr || product.nameEn,
      productMainId: record.trendyolStockCode,
      brandId: this.config.defaultBrandId,
      categoryId: categoryMapping.trendyolCategoryId,
      quantity: stock,
      stockCode: record.trendyolStockCode,
      dimensionalWeight: variant?.weight
        ? parseFloat(variant.weight.toString())
        : 1, // Default to 1 kg if no weight specified
      description: product.descTr || product.descEn || product.nameTr,
      currencyType: this.config.currencyType,
      listPrice: price,
      salePrice: price,
      cargoCompanyId: this.config.defaultCargoCompanyId,
      deliveryDuration: 3,
      images: imageUrls.map((url) => ({ url })),
      vatRate: this.config.defaultVatRate,
      shipmentAddressId: this.config.defaultShipmentAddressId,
      returningAddressId: this.config.defaultReturningAddressId,
      attributes: attributes.length > 0 ? attributes : undefined,
    };
  }

  // ----------------------------------------
  // Product Sync - Update
  // ----------------------------------------

  /**
   * Update products on Trendyol
   */
  async updateProducts(barcodes: string[]): Promise<TrendyolBatchStatusResponse | null> {
    const records = await TrendyolProductSync.find({
      trendyolBarcode: { $in: barcodes },
      isApproved: true,
    });

    if (records.length === 0) {
      return null;
    }

    const items: TrendyolProductItem[] = [];

    for (const record of records) {
      try {
        const item = await this.buildTrendyolProduct(record);
        if (item) {
          items.push(item);
        }
      } catch (error) {
        console.error(`[Trendyol] Error building product ${record.trendyolBarcode}:`, error);
      }
    }

    if (items.length === 0) {
      return null;
    }

    const request: TrendyolProductUpdateRequest = { items };
    const response = await this.client.updateProducts(request);

    await this.trackBatchOperation(response.batchRequestId, 'update_product', items);

    return await this.client.waitForBatch(response.batchRequestId);
  }

  // ----------------------------------------
  // Price & Stock Sync
  // ----------------------------------------

  /**
   * Sync price and stock for all approved products
   */
  async syncPriceAndStock(): Promise<void> {
    const records = await TrendyolProductSync.find({
      isApproved: true,
      syncStatus: 'synced',
    });

    if (records.length === 0) {
      return;
    }

    const items: TrendyolPriceAndInventoryItem[] = [];

    for (const record of records) {
      const variant = record.variantId
        ? await ProductVariant.findById(record.variantId)
        : null;

      const product = await Product.findById(record.productId);

      if (!product?.isActive || (variant && !variant.isActive)) {
        continue;
      }

      const price = variant
        ? parseFloat(variant.priceTRY?.toString() || '0')
        : parseFloat(product.basePriceTRY?.toString() || '0');

      const stock = variant?.stock || 0;

      // Check if update needed
      if (record.localPrice === price && record.localStock === stock) {
        continue;
      }

      items.push({
        barcode: record.trendyolBarcode,
        quantity: stock,
        salePrice: price,
        listPrice: price,
      });

      // Update local tracking
      record.localPrice = price;
      record.localStock = stock;
      await record.save();
    }

    if (items.length === 0) {
      return;
    }

    // Batch in chunks
    for (let i = 0; i < items.length; i += this.config.batchSize) {
      const chunk = items.slice(i, i + this.config.batchSize);

      try {
        const response = await this.client.updatePriceAndStock({ items: chunk });
        await this.trackBatchOperation(
          response.batchRequestId,
          'update_price_stock',
          chunk.map((c) => ({ barcode: c.barcode }))
        );

        // Update sync timestamps
        await TrendyolProductSync.updateMany(
          { trendyolBarcode: { $in: chunk.map((c) => c.barcode) } },
          {
            priceLastSynced: new Date(),
            stockLastSynced: new Date(),
          }
        );

        console.log(`[Trendyol] Updated price/stock for ${chunk.length} products`);
      } catch (error) {
        console.error('[Trendyol] Error updating price/stock:', error);
      }
    }
  }

  /**
   * Update stock for specific variants
   */
  async updateStock(
    updates: Array<{ barcode: string; quantity: number }>
  ): Promise<void> {
    const items: TrendyolPriceAndInventoryItem[] = [];

    for (const update of updates) {
      // Get current price from sync record or product
      const syncRecord = await TrendyolProductSync.findOne({
        trendyolBarcode: update.barcode,
      });

      const price = syncRecord?.localPrice || 0;

      items.push({
        barcode: update.barcode,
        quantity: update.quantity,
        salePrice: price,
        listPrice: price,
      });
    }

    await this.client.updatePriceAndStock({ items });

    // Update local tracking
    for (const update of updates) {
      await TrendyolProductSync.updateOne(
        { trendyolBarcode: update.barcode },
        {
          localStock: update.quantity,
          stockLastSynced: new Date(),
        }
      );
    }
  }

  // ----------------------------------------
  // Order Sync
  // ----------------------------------------

  /**
   * Poll for new orders from Trendyol
   */
  async pollNewOrders(): Promise<TrendyolOrder[]> {
    try {
      // Get last synced time, default to 24 hours ago
      const lastSync = await TrendyolOrderSync.findOne()
        .sort({ createdAt: -1 })
        .select('createdAt');

      const startDate = lastSync
        ? lastSync.createdAt.getTime()
        : Date.now() - 24 * 60 * 60 * 1000;

      const orders = await this.client.getNewOrders(startDate);

      console.log(`[Trendyol] Found ${orders.length} new orders`);

      for (const order of orders) {
        await this.processIncomingOrder(order);
      }

      return orders;
    } catch (error) {
      console.error('[Trendyol] Error polling orders:', error);
      throw error;
    }
  }

  /**
   * Process an incoming order from Trendyol
   */
  private async processIncomingOrder(order: TrendyolOrder): Promise<ITrendyolOrderSync> {
    // Check if order already exists
    let syncRecord = await TrendyolOrderSync.findOne({
      trendyolOrderNumber: order.orderNumber,
    });

    if (syncRecord) {
      // Update status if changed
      if (syncRecord.trendyolStatus !== order.status) {
        syncRecord.trendyolStatus = order.status;
        syncRecord.orderData = order as unknown as Record<string, unknown>;
        await syncRecord.save();
      }
      return syncRecord;
    }

    // Create sync record
    syncRecord = new TrendyolOrderSync({
      trendyolOrderNumber: order.orderNumber,
      trendyolPackageId: order.id,
      trendyolStatus: order.status,
      orderData: order as unknown as Record<string, unknown>,
      customerInfo: {
        firstName: order.customerFirstName,
        lastName: order.customerLastName,
        address: order.shipmentAddress?.address1,
        city: order.shipmentAddress?.city,
        district: order.shipmentAddress?.district,
      },
      syncStatus: 'pending',
    });

    await syncRecord.save();

    // Create local order
    try {
      const localOrder = await this.createLocalOrder(order, syncRecord);
      syncRecord.orderId = localOrder._id;
      syncRecord.syncStatus = 'synced';
      await syncRecord.save();

      // Reduce stock
      await this.reduceStockForOrder(order);
    } catch (error) {
      syncRecord.syncStatus = 'failed';
      syncRecord.lastError = (error as Error).message;
      await syncRecord.save();
    }

    return syncRecord;
  }

  /**
   * Create local order from Trendyol order
   */
  private async createLocalOrder(
    trendyolOrder: TrendyolOrder,
    syncRecord: ITrendyolOrderSync
  ): Promise<mongoose.Types.ObjectId> {
    // Map order lines to local products
    const orderItems = [];

    for (const line of trendyolOrder.lines) {
      const productSync = await TrendyolProductSync.findOne({
        trendyolBarcode: line.barcode,
      });

      if (productSync) {
        orderItems.push({
          productId: productSync.productId,
          variantId: productSync.variantId,
          quantity: line.quantity,
          priceTRY: line.price,
          discount: line.discount || 0,
          trendyolLineId: line.lineId,
        });
      }
    }

    // Create order
    const order = new Order({
      userId: null, // No user for marketplace orders
      orderNumber: `TY-${trendyolOrder.orderNumber}`,
      source: 'trendyol',
      status: 'pending',
      items: orderItems,
      shippingAddress: {
        firstName: syncRecord.customerInfo.firstName,
        lastName: syncRecord.customerInfo.lastName,
        address: syncRecord.customerInfo.address,
        city: syncRecord.customerInfo.city,
        district: syncRecord.customerInfo.district,
        phone: syncRecord.customerInfo.phone,
      },
      subtotalTRY: trendyolOrder.grossAmount,
      shippingTRY: 0, // Trendyol handles shipping
      discountTRY: trendyolOrder.totalDiscount,
      totalTRY: trendyolOrder.totalPrice,
      cargoCompanyId: trendyolOrder.cargoProviderName,
      cargoTrackingNumber: trendyolOrder.cargoTrackingNumber,
      metadata: {
        trendyolOrderNumber: trendyolOrder.orderNumber,
        trendyolPackageId: trendyolOrder.id,
      },
    });

    await order.save();
    return order._id;
  }

  /**
   * Reduce stock when order is placed
   */
  private async reduceStockForOrder(order: TrendyolOrder): Promise<void> {
    for (const line of order.lines) {
      const productSync = await TrendyolProductSync.findOne({
        trendyolBarcode: line.barcode,
      });

      if (productSync?.variantId) {
        await ProductVariant.updateOne(
          { _id: productSync.variantId },
          { $inc: { stock: -line.quantity, reservedStock: line.quantity } }
        );
      }
    }
  }

  // ----------------------------------------
  // Shipment Operations
  // ----------------------------------------

  /**
   * Mark order as picking (preparing)
   */
  async markOrderAsPicking(trendyolOrderNumber: string): Promise<void> {
    const syncRecord = await TrendyolOrderSync.findOne({ trendyolOrderNumber });
    if (!syncRecord) {
      throw new Error(`Order not found: ${trendyolOrderNumber}`);
    }

    const order = syncRecord.orderData as unknown as TrendyolOrder;
    await this.client.markAsPicking(order);

    syncRecord.trendyolStatus = 'Picking';
    await syncRecord.save();
  }

  /**
   * Mark order as invoiced (ready to ship)
   */
  async markOrderAsInvoiced(trendyolOrderNumber: string): Promise<void> {
    const syncRecord = await TrendyolOrderSync.findOne({ trendyolOrderNumber });
    if (!syncRecord) {
      throw new Error(`Order not found: ${trendyolOrderNumber}`);
    }

    const order = syncRecord.orderData as unknown as TrendyolOrder;
    await this.client.markAsInvoiced(order);

    syncRecord.trendyolStatus = 'Invoiced';
    await syncRecord.save();
  }

  /**
   * Update tracking number
   */
  async updateTrackingNumber(
    trendyolOrderNumber: string,
    trackingNumber: string
  ): Promise<void> {
    const syncRecord = await TrendyolOrderSync.findOne({ trendyolOrderNumber });
    if (!syncRecord) {
      throw new Error(`Order not found: ${trendyolOrderNumber}`);
    }

    await this.client.updateTrackingNumber(syncRecord.trendyolPackageId, trackingNumber);

    syncRecord.trackingNumber = trackingNumber;
    syncRecord.shippedAt = new Date();
    await syncRecord.save();
  }

  /**
   * Ship order (mark as invoiced + update tracking)
   */
  async shipOrder(
    trendyolOrderNumber: string,
    trackingNumber: string
  ): Promise<void> {
    await this.markOrderAsInvoiced(trendyolOrderNumber);
    await this.updateTrackingNumber(trendyolOrderNumber, trackingNumber);
  }

  // ----------------------------------------
  // Batch Operation Tracking
  // ----------------------------------------

  /**
   * Track a batch operation
   */
  private async trackBatchOperation(
    batchRequestId: string,
    operationType: 'create_product' | 'update_product' | 'update_price_stock',
    items: Array<{ barcode: string; productId?: mongoose.Types.ObjectId }>
  ): Promise<void> {
    const batch = new TrendyolBatchOperation({
      batchRequestId,
      operationType,
      status: 'IN_PROGRESS',
      totalItems: items.length,
      items: items.map((item) => ({
        barcode: item.barcode,
        productId: item.productId,
        status: 'pending',
      })),
    });

    await batch.save();
  }

  /**
   * Process batch result and update sync records
   */
  async processBatchResult(batchRequestId: string): Promise<void> {
    const status = await this.client.getBatchStatus(batchRequestId);
    const batch = await TrendyolBatchOperation.findOne({ batchRequestId });

    if (!batch) {
      return;
    }

    batch.status = status.status;
    if (status.status === 'COMPLETED' || status.status === 'FAILED') {
      batch.completedAt = new Date();
    }

    // Process individual item results
    if (status.items) {
      for (const item of status.items) {
        const batchItem = batch.items.find((i) => i.barcode === item.barcode);
        if (batchItem) {
          batchItem.status = item.status === 'SUCCESS' ? 'success' : 'failed';
          batchItem.errorMessage = item.failureReasons?.join(', ');
        }

        // Update product sync record
        const updateData: Partial<ITrendyolProductSync> = {
          batchStatus: status.status,
        };

        if (item.status === 'SUCCESS') {
          updateData.syncStatus = 'synced';
          updateData.lastSuccessfulSync = new Date();
          updateData.isApproved = true;
        } else {
          updateData.syncStatus = 'failed';
          updateData.lastError = item.failureReasons?.join(', ');
        }

        await TrendyolProductSync.updateOne(
          { trendyolBarcode: item.barcode },
          updateData
        );
      }
    }

    batch.successCount = batch.items.filter((i) => i.status === 'success').length;
    batch.failureCount = batch.items.filter((i) => i.status === 'failed').length;

    await batch.save();
  }

  // ----------------------------------------
  // Utility Methods
  // ----------------------------------------

  /**
   * Get sync statistics
   */
  async getSyncStats(): Promise<{
    products: {
      total: number;
      pending: number;
      synced: number;
      failed: number;
      approved: number;
    };
    orders: {
      total: number;
      pending: number;
      synced: number;
      failed: number;
    };
    batches: {
      inProgress: number;
      completed: number;
      failed: number;
    };
  }> {
    const [productStats, orderStats, batchStats] = await Promise.all([
      Promise.all([
        TrendyolProductSync.countDocuments(),
        TrendyolProductSync.countDocuments({ syncStatus: 'pending' }),
        TrendyolProductSync.countDocuments({ syncStatus: 'synced' }),
        TrendyolProductSync.countDocuments({ syncStatus: 'failed' }),
        TrendyolProductSync.countDocuments({ isApproved: true }),
      ]),
      Promise.all([
        TrendyolOrderSync.countDocuments(),
        TrendyolOrderSync.countDocuments({ syncStatus: 'pending' }),
        TrendyolOrderSync.countDocuments({ syncStatus: 'synced' }),
        TrendyolOrderSync.countDocuments({ syncStatus: 'failed' }),
      ]),
      Promise.all([
        TrendyolBatchOperation.countDocuments({ status: 'IN_PROGRESS' }),
        TrendyolBatchOperation.countDocuments({ status: 'COMPLETED' }),
        TrendyolBatchOperation.countDocuments({ status: 'FAILED' }),
      ]),
    ]);

    return {
      products: {
        total: productStats[0],
        pending: productStats[1],
        synced: productStats[2],
        failed: productStats[3],
        approved: productStats[4],
      },
      orders: {
        total: orderStats[0],
        pending: orderStats[1],
        synced: orderStats[2],
        failed: orderStats[3],
      },
      batches: {
        inProgress: batchStats[0],
        completed: batchStats[1],
        failed: batchStats[2],
      },
    };
  }

  /**
   * Retry failed products
   */
  async retryFailedProducts(): Promise<number> {
    const result = await TrendyolProductSync.updateMany(
      { syncStatus: 'failed', errorCount: { $lt: 5 } },
      { syncStatus: 'pending' }
    );

    return result.modifiedCount;
  }

  /**
   * Get client for direct API access
   */
  getClient(): TrendyolClient {
    return this.client;
  }
}

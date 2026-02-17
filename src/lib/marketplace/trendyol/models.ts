/**
 * Trendyol Sync Status Model
 * Tracks product sync status between local DB and Trendyol
 */

import mongoose, { Schema, Document, Model } from 'mongoose';

// ============================================
// Interfaces
// ============================================

export interface ITrendyolProductSync extends Document {
  productId: mongoose.Types.ObjectId;
  variantId?: mongoose.Types.ObjectId;
  trendyolBarcode: string;
  trendyolProductId?: number;
  trendyolStockCode: string;

  // Sync status
  syncStatus: 'pending' | 'syncing' | 'synced' | 'failed';
  lastSyncAttempt?: Date;
  lastSuccessfulSync?: Date;
  lastError?: string;
  errorCount: number;

  // Batch tracking
  lastBatchId?: string;
  batchStatus?: 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';

  // Price & Stock sync
  priceLastSynced?: Date;
  stockLastSynced?: Date;
  localPrice?: number;
  trendyolPrice?: number;
  localStock?: number;
  trendyolStock?: number;

  // Approval status
  isApproved: boolean;
  rejectionReason?: string;

  createdAt: Date;
  updatedAt: Date;
}

export interface ITrendyolOrderSync extends Document {
  orderId: mongoose.Types.ObjectId;
  trendyolOrderNumber: string;
  trendyolPackageId: number;
  trendyolStatus: string;
  localStatus: string;

  // Original order data
  orderData: Record<string, unknown>;
  customerInfo: {
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    district?: string;
  };

  // Sync tracking
  syncStatus: 'pending' | 'processing' | 'synced' | 'failed';
  lastSyncAttempt?: Date;
  lastError?: string;

  // Shipping
  trackingNumber?: string;
  cargoCompanyId?: number;
  cargoProviderCode?: string;
  shippedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

export interface ITrendyolCategoryMapping extends Document {
  localCategoryId: mongoose.Types.ObjectId;
  trendyolCategoryId: number;
  trendyolCategoryName: string;
  trendyolCategoryPath?: string;
  attributeMapping: Record<string, number | string>;
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

export interface ITrendyolBrand extends Document {
  trendyolBrandId: number;
  name: string;
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

export interface ITrendyolBatchOperation extends Document {
  batchRequestId: string;
  operationType: 'create_product' | 'update_product' | 'update_price_stock';
  status: 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  
  totalItems: number;
  successCount: number;
  failureCount: number;
  
  items: Array<{
    barcode: string;
    productId?: mongoose.Types.ObjectId;
    status: 'pending' | 'success' | 'failed';
    errorMessage?: string;
  }>;

  startedAt: Date;
  completedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// Schemas
// ============================================

const TrendyolProductSyncSchema = new Schema<ITrendyolProductSync>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    variantId: {
      type: Schema.Types.ObjectId,
      ref: 'ProductVariant',
    },
    trendyolBarcode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    trendyolProductId: {
      type: Number,
      sparse: true,
    },
    trendyolStockCode: {
      type: String,
      required: true,
      index: true,
    },
    syncStatus: {
      type: String,
      enum: ['pending', 'syncing', 'synced', 'failed'],
      default: 'pending',
      index: true,
    },
    lastSyncAttempt: Date,
    lastSuccessfulSync: Date,
    lastError: String,
    errorCount: {
      type: Number,
      default: 0,
    },
    lastBatchId: String,
    batchStatus: {
      type: String,
      enum: ['IN_PROGRESS', 'COMPLETED', 'FAILED'],
    },
    priceLastSynced: Date,
    stockLastSynced: Date,
    localPrice: Number,
    trendyolPrice: Number,
    localStock: Number,
    trendyolStock: Number,
    isApproved: {
      type: Boolean,
      default: false,
    },
    rejectionReason: String,
  },
  {
    timestamps: true,
  }
);

const TrendyolOrderSyncSchema = new Schema<ITrendyolOrderSync>(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
    },
    trendyolOrderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    trendyolPackageId: {
      type: Number,
      required: true,
      unique: true,
      index: true,
    },
    trendyolStatus: {
      type: String,
      required: true,
    },
    localStatus: {
      type: String,
      default: 'pending',
    },
    orderData: {
      type: Schema.Types.Mixed,
      default: {},
    },
    customerInfo: {
      firstName: String,
      lastName: String,
      email: String,
      phone: String,
      address: String,
      city: String,
      district: String,
    },
    syncStatus: {
      type: String,
      enum: ['pending', 'processing', 'synced', 'failed'],
      default: 'pending',
      index: true,
    },
    lastSyncAttempt: Date,
    lastError: String,
    trackingNumber: String,
    cargoCompanyId: Number,
    cargoProviderCode: String,
    shippedAt: Date,
  },
  {
    timestamps: true,
  }
);

const TrendyolCategoryMappingSchema = new Schema<ITrendyolCategoryMapping>(
  {
    localCategoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    trendyolCategoryId: {
      type: Number,
      required: true,
      index: true,
    },
    trendyolCategoryName: {
      type: String,
      required: true,
    },
    trendyolCategoryPath: String,
    attributeMapping: {
      type: Schema.Types.Mixed,
      default: {},
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const TrendyolBrandSchema = new Schema<ITrendyolBrand>(
  {
    trendyolBrandId: {
      type: Number,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const TrendyolBatchOperationSchema = new Schema<ITrendyolBatchOperation>(
  {
    batchRequestId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    operationType: {
      type: String,
      enum: ['create_product', 'update_product', 'update_price_stock'],
      required: true,
    },
    status: {
      type: String,
      enum: ['IN_PROGRESS', 'COMPLETED', 'FAILED'],
      default: 'IN_PROGRESS',
      index: true,
    },
    totalItems: {
      type: Number,
      required: true,
    },
    successCount: {
      type: Number,
      default: 0,
    },
    failureCount: {
      type: Number,
      default: 0,
    },
    items: [
      {
        barcode: String,
        productId: Schema.Types.ObjectId,
        status: {
          type: String,
          enum: ['pending', 'success', 'failed'],
          default: 'pending',
        },
        errorMessage: String,
      },
    ],
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: Date,
  },
  {
    timestamps: true,
  }
);

// ============================================
// Indexes
// ============================================

// Compound indexes for efficient queries
TrendyolProductSyncSchema.index({ productId: 1, variantId: 1 });
TrendyolProductSyncSchema.index({ syncStatus: 1, lastSyncAttempt: 1 });
TrendyolOrderSyncSchema.index({ trendyolStatus: 1, createdAt: -1 });
TrendyolBatchOperationSchema.index({ status: 1, createdAt: -1 });

// ============================================
// Models
// ============================================

export const TrendyolProductSync =
  (mongoose.models.TrendyolProductSync as Model<ITrendyolProductSync>) ||
  mongoose.model<ITrendyolProductSync>('TrendyolProductSync', TrendyolProductSyncSchema);

export const TrendyolOrderSync =
  (mongoose.models.TrendyolOrderSync as Model<ITrendyolOrderSync>) ||
  mongoose.model<ITrendyolOrderSync>('TrendyolOrderSync', TrendyolOrderSyncSchema);

export const TrendyolCategoryMapping =
  (mongoose.models.TrendyolCategoryMapping as Model<ITrendyolCategoryMapping>) ||
  mongoose.model<ITrendyolCategoryMapping>('TrendyolCategoryMapping', TrendyolCategoryMappingSchema);

export const TrendyolBrand =
  (mongoose.models.TrendyolBrand as Model<ITrendyolBrand>) ||
  mongoose.model<ITrendyolBrand>('TrendyolBrand', TrendyolBrandSchema);

export const TrendyolBatchOperation =
  (mongoose.models.TrendyolBatchOperation as Model<ITrendyolBatchOperation>) ||
  mongoose.model<ITrendyolBatchOperation>('TrendyolBatchOperation', TrendyolBatchOperationSchema);

import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProductVariant extends Document {
  _id: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  materialId?: mongoose.Types.ObjectId;
  sku: string;
  nameEn?: string;
  nameTr?: string;
  priceTRY: mongoose.Types.Decimal128;
  compareAtPrice?: mongoose.Types.Decimal128;
  costTRY?: mongoose.Types.Decimal128;
  stock: number;
  reservedStock: number;
  lowStockThreshold: number;
  weight?: mongoose.Types.Decimal128;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
  images: string[];
  isDefault: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductVariantSchema = new Schema<IProductVariant>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    materialId: {
      type: Schema.Types.ObjectId,
      ref: 'Material',
      index: true,
    },
    sku: { type: String, required: true, unique: true, index: true },
    nameEn: { type: String },
    nameTr: { type: String },
    priceTRY: { type: Schema.Types.Decimal128, required: true },
    compareAtPrice: { type: Schema.Types.Decimal128 },
    costTRY: { type: Schema.Types.Decimal128 },
    stock: { type: Number, default: 0, index: true },
    reservedStock: { type: Number, default: 0 },
    lowStockThreshold: { type: Number, default: 5 },
    weight: { type: Schema.Types.Decimal128 },
    dimensions: {
      type: new Schema(
        {
          length: Number,
          width: Number,
          height: Number,
        },
        { _id: false }
      ),
    },
    images: [{ type: String }],
    isDefault: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// Virtual for getting available stock
ProductVariantSchema.virtual('availableStock').get(function () {
  return this.stock - this.reservedStock;
});

// Virtual for getting price as number
ProductVariantSchema.virtual('priceNumber').get(function () {
  return parseFloat(this.priceTRY?.toString() || '0');
});

export const ProductVariant: Model<IProductVariant> =
  mongoose.models.ProductVariant ||
  mongoose.model<IProductVariant>('ProductVariant', ProductVariantSchema);

import mongoose, { Schema, Document, Model } from 'mongoose';

export const SlotType = {
  CHAIN: 'CHAIN',
  PENDANT: 'PENDANT',
  CHARM: 'CHARM',
  CLASP: 'CLASP',
  CONNECTOR: 'CONNECTOR',
  BEAD: 'BEAD',
  SPACER: 'SPACER',
  EXTENSION: 'EXTENSION',
  NONE: 'NONE',
} as const;

export type SlotTypeValue = (typeof SlotType)[keyof typeof SlotType];

export interface IProduct extends Document {
  _id: mongoose.Types.ObjectId;
  categoryId: mongoose.Types.ObjectId;
  jewelryTypeId?: mongoose.Types.ObjectId;
  sku: string;
  slug: string;
  nameEn: string;
  nameTr: string;
  descEn?: string;
  descTr?: string;
  shortDescEn?: string;
  shortDescTr?: string;
  basePriceTRY: mongoose.Types.Decimal128;
  slotType: SlotTypeValue;
  tags: string[];
  position: number;
  isFeatured: boolean;
  isActive: boolean;
  metaTitleEn?: string;
  metaTitleTr?: string;
  metaDescEn?: string;
  metaDescTr?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    jewelryTypeId: {
      type: Schema.Types.ObjectId,
      ref: 'JewelryType',
      index: true,
    },
    sku: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    nameEn: { type: String, required: true },
    nameTr: { type: String, required: true },
    descEn: { type: String },
    descTr: { type: String },
    shortDescEn: { type: String },
    shortDescTr: { type: String },
    basePriceTRY: { type: Schema.Types.Decimal128, required: true },
    slotType: {
      type: String,
      enum: Object.values(SlotType),
      default: 'NONE',
      index: true,
    },
    tags: [{ type: String }],
    position: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    metaTitleEn: { type: String },
    metaTitleTr: { type: String },
    metaDescEn: { type: String },
    metaDescTr: { type: String },
  },
  { timestamps: true }
);

ProductSchema.index({ isActive: 1, isFeatured: 1 });
ProductSchema.index({ tags: 1 });

// Virtual for getting price as number
ProductSchema.virtual('basePriceNumber').get(function () {
  return parseFloat(this.basePriceTRY?.toString() || '0');
});

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);

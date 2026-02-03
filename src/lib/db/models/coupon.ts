import mongoose, { Schema, Document, Model } from 'mongoose';

export const CouponType = {
  PERCENTAGE: 'PERCENTAGE',
  FIXED_AMOUNT: 'FIXED_AMOUNT',
  FREE_SHIPPING: 'FREE_SHIPPING',
} as const;

export type CouponTypeValue = (typeof CouponType)[keyof typeof CouponType];

export interface ICoupon extends Document {
  _id: mongoose.Types.ObjectId;
  code: string;
  type: CouponTypeValue;
  value: mongoose.Types.Decimal128;
  minimumOrderAmount?: mongoose.Types.Decimal128;
  maximumDiscount?: mongoose.Types.Decimal128;
  usageLimit?: number;
  usageCount: number;
  userLimit: number;
  validFrom: Date;
  validUntil: Date;
  isActive: boolean;
  applicableCategories: mongoose.Types.ObjectId[];
  applicableProducts: mongoose.Types.ObjectId[];
  excludedProducts: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const CouponSchema = new Schema<ICoupon>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, index: true },
    type: {
      type: String,
      enum: Object.values(CouponType),
      required: true,
    },
    value: { type: Schema.Types.Decimal128, required: true },
    minimumOrderAmount: { type: Schema.Types.Decimal128 },
    maximumDiscount: { type: Schema.Types.Decimal128 },
    usageLimit: { type: Number },
    usageCount: { type: Number, default: 0 },
    userLimit: { type: Number, default: 1 },
    validFrom: { type: Date, required: true },
    validUntil: { type: Date, required: true, index: true },
    isActive: { type: Boolean, default: true, index: true },
    applicableCategories: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    applicableProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    excludedProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
  },
  { timestamps: true }
);

// Index for active valid coupons lookup
CouponSchema.index({ isActive: 1, validFrom: 1, validUntil: 1 });

export const Coupon: Model<ICoupon> =
  mongoose.models.Coupon || mongoose.model<ICoupon>('Coupon', CouponSchema);

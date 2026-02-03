import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBundleData {
  baseProductId: mongoose.Types.ObjectId;
  componentIds: mongoose.Types.ObjectId[];
  jewelryTypeId: mongoose.Types.ObjectId;
  previewImage?: string;
}

export interface ICartItem extends Document {
  _id: mongoose.Types.ObjectId;
  cartId: mongoose.Types.ObjectId;
  variantId: mongoose.Types.ObjectId;
  quantity: number;
  isBundle: boolean;
  bundleData?: IBundleData;
  addedAt: Date;
}

export interface ICart extends Document {
  _id: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  sessionId?: string;
  couponId?: mongoose.Types.ObjectId;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const BundleDataSchema = new Schema<IBundleData>(
  {
    baseProductId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    componentIds: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    jewelryTypeId: { type: Schema.Types.ObjectId, ref: 'JewelryType', required: true },
    previewImage: { type: String },
  },
  { _id: false }
);

const CartSchema = new Schema<ICart>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    sessionId: { type: String, index: true },
    couponId: { type: Schema.Types.ObjectId, ref: 'Coupon' },
    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: true }
);

const CartItemSchema = new Schema<ICartItem>({
  cartId: {
    type: Schema.Types.ObjectId,
    ref: 'Cart',
    required: true,
    index: true,
  },
  variantId: {
    type: Schema.Types.ObjectId,
    ref: 'ProductVariant',
    required: true,
  },
  quantity: { type: Number, required: true, min: 1, default: 1 },
  isBundle: { type: Boolean, default: false },
  bundleData: BundleDataSchema,
  addedAt: { type: Date, default: Date.now },
});

export const Cart: Model<ICart> =
  mongoose.models.Cart || mongoose.model<ICart>('Cart', CartSchema);

export const CartItem: Model<ICartItem> =
  mongoose.models.CartItem || mongoose.model<ICartItem>('CartItem', CartItemSchema);

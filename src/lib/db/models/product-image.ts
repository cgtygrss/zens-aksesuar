import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProductImage extends Document {
  _id: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  url: string;
  alt?: string;
  position: number;
  isPreview: boolean;
  createdAt: Date;
}

const ProductImageSchema = new Schema<IProductImage>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    url: { type: String, required: true },
    alt: { type: String },
    position: { type: Number, default: 0 },
    isPreview: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ProductImageSchema.index({ productId: 1, position: 1 });

export const ProductImage: Model<IProductImage> =
  mongoose.models.ProductImage ||
  mongoose.model<IProductImage>('ProductImage', ProductImageSchema);

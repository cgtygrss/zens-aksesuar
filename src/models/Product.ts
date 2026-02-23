import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProduct extends Document {
    name: { tr: string; en: string };
    description: { tr: string; en: string };
    price: number;
    currency: string;
    images: string[];
    category: mongoose.Types.ObjectId;
    stock: number;
    sku: string;
    featured: boolean;
    isActive: boolean;
    weight: number; // grams
    dimensions?: { length: number; width: number; height: number }; // cm
    createdAt: Date;
    updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
    {
        name: {
            tr: { type: String, required: true },
            en: { type: String, required: true },
        },
        description: {
            tr: { type: String, required: true },
            en: { type: String, required: true },
        },
        price: { type: Number, required: true },
        currency: { type: String, default: 'TRY' },
        images: [{ type: String }],
        category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
        stock: { type: Number, default: 0 },
        sku: { type: String, required: true, unique: true },
        featured: { type: Boolean, default: false },
        isActive: { type: Boolean, default: true },
        weight: { type: Number, default: 0 },
        dimensions: {
            length: { type: Number },
            width: { type: Number },
            height: { type: Number },
        },
    },
    { timestamps: true }
);

ProductSchema.index({ 'name.tr': 'text', 'name.en': 'text', 'description.tr': 'text', 'description.en': 'text' });

const Product: Model<IProduct> = mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);
export default Product;

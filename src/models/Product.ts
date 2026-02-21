import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProductVariant {
    material: 'gold' | 'silver' | 'steel' | 'brass' | 'leather' | 'fabric' | 'gemstone' | 'resin';
    color: string;
    size?: string;
    sku: string;
    price?: number;
    stock: number;
    images: string[];
}

export interface IProduct extends Document {
    name: {
        tr: string; en: string; fr: string; ar: string; de: string; es: string; ru: string; zh: string;
    };
    slug: string;
    description: {
        tr: string; en: string; fr: string; ar: string; de: string; es: string; ru: string; zh: string;
    };
    category: 'chain' | 'strap' | 'charm' | 'clasp' | 'bead' | 'finding';
    images: string[];
    basePrice: number;
    variants: IProductVariant[];
    averageRating: number;
    reviewCount: number;
    isActive: boolean;
    tags: string[];
    createdAt: Date;
    updatedAt: Date;
}

const TranslatedStringSchema = new Schema(
    {
        tr: { type: String, required: true },
        en: { type: String, required: true },
        fr: { type: String, required: true },
        ar: { type: String, required: true },
        de: { type: String, required: true },
        es: { type: String, required: true },
        ru: { type: String, required: true },
        zh: { type: String, required: true },
    },
    { _id: false }
);

const ProductVariantSchema = new Schema(
    {
        material: {
            type: String,
            enum: ['gold', 'silver', 'steel', 'brass', 'leather', 'fabric', 'gemstone', 'resin'],
            required: true,
        },
        color: { type: String, required: true },
        size: { type: String },
        sku: { type: String, required: true, unique: true },
        price: { type: Number },
        stock: { type: Number, required: true, default: 0 },
        images: [{ type: String }],
    },
    { _id: true }
);

const ProductSchema: Schema = new Schema(
    {
        name: { type: TranslatedStringSchema, required: true },
        slug: { type: String, required: true, unique: true, index: true },
        description: { type: TranslatedStringSchema, required: true },
        category: {
            type: String,
            enum: ['chain', 'strap', 'charm', 'clasp', 'bead', 'finding'],
            required: true,
        },
        images: [{ type: String, required: true }],
        basePrice: { type: Number, required: true },
        variants: [ProductVariantSchema],
        averageRating: { type: Number, default: 0 },
        reviewCount: { type: Number, default: 0 },
        isActive: { type: Boolean, default: true },
        tags: [{ type: String }],
    },
    { timestamps: true }
);

export const Product: Model<IProduct> = mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);

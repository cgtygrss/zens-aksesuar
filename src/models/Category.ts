import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICategory extends Document {
    name: { tr: string; en: string };
    slug: string;
    description: { tr: string; en: string };
    image: string;
    isActive: boolean;
    sortOrder: number;
    createdAt: Date;
    updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
    {
        name: {
            tr: { type: String, required: true },
            en: { type: String, required: true },
        },
        slug: { type: String, required: true, unique: true },
        description: {
            tr: { type: String, default: '' },
            en: { type: String, default: '' },
        },
        image: { type: String, default: '' },
        isActive: { type: Boolean, default: true },
        sortOrder: { type: Number, default: 0 },
    },
    { timestamps: true }
);

const Category: Model<ICategory> = mongoose.models.Category || mongoose.model<ICategory>('Category', CategorySchema);
export default Category;

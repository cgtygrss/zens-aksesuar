import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICategory extends Document {
  _id: mongoose.Types.ObjectId;
  parentId?: mongoose.Types.ObjectId;
  slug: string;
  nameEn: string;
  nameTr: string;
  descEn?: string;
  descTr?: string;
  image?: string;
  position: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    parentId: { type: Schema.Types.ObjectId, ref: 'Category' },
    slug: { type: String, required: true, unique: true, index: true },
    nameEn: { type: String, required: true },
    nameTr: { type: String, required: true },
    descEn: { type: String },
    descTr: { type: String },
    image: { type: String },
    position: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

CategorySchema.index({ parentId: 1 });
CategorySchema.index({ isActive: 1, position: 1 });

export const Category: Model<ICategory> =
  mongoose.models.Category || mongoose.model<ICategory>('Category', CategorySchema);

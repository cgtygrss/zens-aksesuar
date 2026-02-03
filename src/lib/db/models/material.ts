import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMaterial extends Document {
  _id: mongoose.Types.ObjectId;
  code: string;
  nameEn: string;
  nameTr: string;
  priceMultiplier: mongoose.Types.Decimal128;
  color?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MaterialSchema = new Schema<IMaterial>(
  {
    code: { type: String, required: true, unique: true, index: true },
    nameEn: { type: String, required: true },
    nameTr: { type: String, required: true },
    priceMultiplier: { type: Schema.Types.Decimal128, default: 1.0 },
    color: { type: String },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Material: Model<IMaterial> =
  mongoose.models.Material || mongoose.model<IMaterial>('Material', MaterialSchema);

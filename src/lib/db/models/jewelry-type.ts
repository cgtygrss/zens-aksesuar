import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISlotConfig {
  id: string;
  type: string;
  name: string;
  required: boolean;
  maxItems: number;
  allowedMaterials?: string[];
}

export interface IJewelryType extends Document {
  _id: mongoose.Types.ObjectId;
  slug: string;
  nameEn: string;
  nameTr: string;
  descEn?: string;
  descTr?: string;
  icon?: string;
  slots: ISlotConfig[];
  requiredSlots: string[];
  position: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SlotConfigSchema = new Schema<ISlotConfig>(
  {
    id: { type: String, required: true },
    type: { type: String, required: true },
    name: { type: String, required: true },
    required: { type: Boolean, default: false },
    maxItems: { type: Number, default: 1 },
    allowedMaterials: [{ type: String }],
  },
  { _id: false }
);

const JewelryTypeSchema = new Schema<IJewelryType>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    nameEn: { type: String, required: true },
    nameTr: { type: String, required: true },
    descEn: { type: String },
    descTr: { type: String },
    icon: { type: String },
    slots: [SlotConfigSchema],
    requiredSlots: [{ type: String }],
    position: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

JewelryTypeSchema.index({ isActive: 1, position: 1 });

export const JewelryType: Model<IJewelryType> =
  mongoose.models.JewelryType ||
  mongoose.model<IJewelryType>('JewelryType', JewelryTypeSchema);

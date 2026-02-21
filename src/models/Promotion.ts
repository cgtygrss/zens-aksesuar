import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IPromotion extends Document {
    code: string;
    type: 'percentage' | 'fixed';
    value: number;
    minOrderAmount?: number;
    maxUses?: number;
    currentUses: number;
    validFrom: Date;
    validUntil: Date;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const PromotionSchema: Schema = new Schema(
    {
        code: { type: String, required: true, unique: true, index: true, uppercase: true },
        type: { type: String, enum: ['percentage', 'fixed'], required: true },
        value: { type: Number, required: true, min: 0 },
        minOrderAmount: { type: Number, min: 0 },
        maxUses: { type: Number, min: 1 },
        currentUses: { type: Number, default: 0 },
        validFrom: { type: Date, required: true },
        validUntil: { type: Date, required: true },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

export const Promotion: Model<IPromotion> = mongoose.models.Promotion || mongoose.model<IPromotion>('Promotion', PromotionSchema);

import mongoose, { Schema, Document, Model } from 'mongoose';

export const RuleType = {
  INCOMPATIBLE: 'INCOMPATIBLE',
  REQUIRES: 'REQUIRES',
  RECOMMENDED: 'RECOMMENDED',
} as const;

export type RuleTypeValue = (typeof RuleType)[keyof typeof RuleType];

export const MatchType = {
  PRODUCT: 'PRODUCT',
  CATEGORY: 'CATEGORY',
  TAG: 'TAG',
  MATERIAL: 'MATERIAL',
  SLOT: 'SLOT',
} as const;

export type MatchTypeValue = (typeof MatchType)[keyof typeof MatchType];

export interface ICompatibilityRule extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  ruleType: RuleTypeValue;
  priority: number;
  isActive: boolean;
  sourceType: MatchTypeValue;
  sourceId: string;
  targetType: MatchTypeValue;
  targetId: string;
  createdAt: Date;
  updatedAt: Date;
}

const CompatibilityRuleSchema = new Schema<ICompatibilityRule>(
  {
    name: { type: String, required: true },
    description: { type: String },
    ruleType: {
      type: String,
      enum: Object.values(RuleType),
      required: true,
    },
    priority: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    sourceType: {
      type: String,
      enum: Object.values(MatchType),
      required: true,
    },
    sourceId: { type: String, required: true },
    targetType: {
      type: String,
      enum: Object.values(MatchType),
      required: true,
    },
    targetId: { type: String, required: true },
  },
  { timestamps: true }
);

CompatibilityRuleSchema.index({ isActive: 1, priority: -1 });
CompatibilityRuleSchema.index({ sourceType: 1, sourceId: 1 });
CompatibilityRuleSchema.index({ targetType: 1, targetId: 1 });

export const CompatibilityRule: Model<ICompatibilityRule> =
  mongoose.models.CompatibilityRule ||
  mongoose.model<ICompatibilityRule>('CompatibilityRule', CompatibilityRuleSchema);

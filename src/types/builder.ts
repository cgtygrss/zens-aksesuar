export interface JewelryTypeSlot {
  id: string;
  type: string;
  name: string;
  required: boolean;
  maxItems: number;
  allowedMaterials?: string[];
}

export interface JewelryTypeData {
  _id: string;
  slug: string;
  name: string;
  description?: string;
  icon?: string;
  slots: JewelryTypeSlot[];
  requiredSlots?: string[];
}

export interface MaterialData {
  _id: string;
  code: string;
  name: string;
  description?: string;
  color?: string;
  priceMultiplier: number;
  isActive?: boolean;
}

export interface ProductForSlot {
  _id: string;
  slug: string;
  name: string;
  sku: string;
  price: number;
  image?: string;
}

export interface SlotProduct {
  _id: string;
  slug: string;
  name: string;
  price: number;
  image?: string;
}

export interface SlotVariant {
  _id: string;
  sku: string;
  price: number;
}

export interface BuilderSlot {
  id: string;
  type: string;
  name: string;
  product?: SlotProduct;
  variant?: SlotVariant;
}

export interface CompatibilityIssue {
  type: 'error' | 'warning';
  message: string;
  slotIds?: string[];
  productIds?: string[];
}

export interface Recommendation {
  type: 'suggestion' | 'upsell';
  message: string;
  productId?: string;
}

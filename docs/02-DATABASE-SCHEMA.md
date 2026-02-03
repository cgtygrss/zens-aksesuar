# Zens Aksesuar - Database Schema

## 📊 Overview

This document defines the complete MongoDB database schema for Zens Aksesuar. The schema is designed to support:

- Modular jewelry products with variants
- Compatibility rules between parts
- Multi-language content (Turkish/English)
- Full e-commerce functionality
- Admin management

---

## 🗄️ Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              CORE ENTITIES                                           │
└─────────────────────────────────────────────────────────────────────────────────────┘

                    ┌───────────────────┐
                    │      Category     │
                    │                   │
                    │ id                │
                    │ parentId?     ───────►┐
                    │ slug              │    │ Self-reference
                    │ nameEn/nameTr     │◄───┘
                    │ position          │
                    └─────────┬─────────┘
                              │
                              │ 1:N
                              ▼
┌───────────────────┐    ┌───────────────────┐    ┌───────────────────┐
│   JewelryType     │    │      Product      │    │      Material     │
│                   │    │                   │    │                   │
│ id                │◄───│ jewelryTypeId?    │───►│ id                │
│ name              │    │ id                │    │ name              │
│ slots[]           │    │ sku               │    │ code              │
│ requiredSlots[]   │    │ slug              │    │ priceMultiplier   │
└───────────────────┘    │ nameEn/nameTr     │    └───────────────────┘
                         │ descEn/descTr     │
                         │ basePriceTRY      │             ┌───────────────────┐
                         │ slotType          │             │   ProductImage    │
                         │ position          │◄────────────│                   │
                         │ tags              │     1:N     │ id                │
                         │ isFeatured        │             │ productId         │
                         │ isActive          │             │ url               │
                         └────────┬──────────┘             │ position          │
                                  │                        │ isPreview         │
                                  │ 1:N                    └───────────────────┘
                                  ▼
                         ┌───────────────────┐
                         │  ProductVariant   │
                         │                   │
                         │ id                │
                         │ productId         │
                         │ materialId?       │
                         │ sku               │
                         │ priceTRY          │
                         │ compareAtPrice    │
                         │ stock             │
                         │ reservedStock     │
                         │ lowStockThreshold │
                         │ images[]          │
                         │ isActive          │
                         └───────────────────┘


┌─────────────────────────────────────────────────────────────────────────────────────┐
│                           COMPATIBILITY SYSTEM                                       │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────┐
│          CompatibilityRule            │
│                                       │
│ id                                    │
│ name                                  │
│ description                           │
│ ruleType (INCOMPATIBLE/REQUIRES/etc.) │
│ priority                              │
│ isActive                              │
│                                       │
│ sourceType (PRODUCT/CATEGORY/TAG/etc.)│
│ sourceId                              │
│ targetType                            │
│ targetId                              │
└───────────────────────────────────────┘

Example Rules:
• "Gold Chain" INCOMPATIBLE with "Silver Charm"
• "Large Pendant" REQUIRES "Thick Chain"
• Category "Anklets" INCOMPATIBLE with Category "Bracelets"


┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              USER & ORDERS                                           │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌───────────────────┐         ┌───────────────────┐
│       User        │         │      Address      │
│                   │         │                   │
│ id                │◄────────│ userId            │
│ email             │   1:N   │ id                │
│ passwordHash      │         │ fullName          │
│ name              │         │ phone             │
│ phone             │         │ line1, line2      │
│ role              │         │ city, district    │
│ emailVerified     │         │ postalCode        │
│ locale            │         │ isDefault         │
│ marketingConsent  │         └───────────────────┘
└────────┬──────────┘
         │
         │ 1:N
         ▼
┌───────────────────┐         ┌───────────────────┐         ┌───────────────────┐
│       Order       │         │     OrderItem     │         │      Shipment     │
│                   │◄────────│                   │         │                   │
│ id                │   1:N   │ orderId           │         │ id                │
│ userId            │         │ variantId         │         │ orderId           │
│ orderNumber       │         │ quantity          │         │ carrier           │
│ status            │         │ unitPrice         │         │ trackingNumber    │
│ subtotalTRY       │         │ totalPrice        │         │ trackingUrl       │
│ shippingTRY       │         │ isBundle          │◄────────│ status            │
│ taxTRY            │         │ bundleData (JSON) │         │ estimatedDelivery │
│ discountTRY       │         └───────────────────┘         └───────────────────┘
│ totalTRY          │
│ shippingAddress   │         ┌───────────────────┐
│ billingAddress    │         │     Payment       │
│ notes             │◄────────│                   │
│ paymentMethod     │   1:1   │ id                │
│ transactionId     │         │ orderId           │
│                   │         │ provider          │
└───────────────────┘         │ externalId        │
                              │ status            │
                              │ amount            │
                              │ metadata (JSON)   │
                              └───────────────────┘


┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              CART & WISHLIST                                         │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌───────────────────┐         ┌───────────────────┐
│       Cart        │         │     CartItem      │
│                   │◄────────│                   │
│ id                │   1:N   │ cartId            │
│ userId?           │         │ variantId         │
│ sessionId?        │         │ quantity          │
│ expiresAt         │         │ isBundle          │
│ couponId?         │         │ bundleData (JSON) │
└───────────────────┘         │ addedAt           │
                              └───────────────────┘

┌───────────────────┐
│     Wishlist      │
│                   │
│ id                │
│ userId            │
│ productId         │
│ variantId?        │
│ addedAt           │
└───────────────────┘


┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              PROMOTIONS                                              │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────┐
│              Coupon                   │
│                                       │
│ id                                    │
│ code                                  │
│ type (PERCENTAGE/FIXED/SHIPPING)      │
│ value                                 │
│ minimumOrderAmount                    │
│ maximumDiscount                       │
│ usageLimit                            │
│ usageCount                            │
│ userLimit                             │
│ validFrom                             │
│ validUntil                            │
│ isActive                              │
│                                       │
│ applicableCategories[]                │
│ applicableProducts[]                  │
│ excludedProducts[]                    │
└───────────────────────────────────────┘
```

---

## 📝 MongoDB Schema (with Mongoose)

```typescript
// lib/models/index.ts

import mongoose, { Schema, Document, Model } from 'mongoose';

// ============================================
// ENUMS / CONSTANTS
// ============================================

export const UserRole = {
  CUSTOMER: 'CUSTOMER',
  ADMIN: 'ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
} as const;

export const OrderStatus = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  PROCESSING: 'PROCESSING',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED',
} as const;

export const PaymentStatus = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED',
} as const;

export const ShipmentStatus = {
  PREPARING: 'PREPARING',
  SHIPPED: 'SHIPPED',
  IN_TRANSIT: 'IN_TRANSIT',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  RETURNED: 'RETURNED',
} as const;

export const RuleType = {
  INCOMPATIBLE: 'INCOMPATIBLE',
  REQUIRES: 'REQUIRES',
  RECOMMENDED: 'RECOMMENDED',
} as const;

enum MatchType {
  PRODUCT
  CATEGORY
  TAG
  MATERIAL
  SLOT
}

export const CouponType = {
  PERCENTAGE: 'PERCENTAGE',
  FIXED_AMOUNT: 'FIXED_AMOUNT',
  FREE_SHIPPING: 'FREE_SHIPPING',
} as const;

export const SlotType = {
  CHAIN: 'CHAIN',
  PENDANT: 'PENDANT',
  CHARM: 'CHARM',
  CLASP: 'CLASP',
  CONNECTOR: 'CONNECTOR',
  BEAD: 'BEAD',
  SPACER: 'SPACER',
  EXTENSION: 'EXTENSION',
  NONE: 'NONE',
} as const;

// ============================================
// USER SCHEMA
// ============================================

const UserSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, index: true },
  emailVerified: { type: Date },
  passwordHash: { type: String },
  name: { type: String },
  phone: { type: String },
  role: { type: String, enum: Object.values(UserRole), default: 'CUSTOMER', index: true },
  locale: { type: String, default: 'tr' },
  marketingConsent: { type: Boolean, default: false },
  lastLoginAt: { type: Date },
}, { timestamps: true });

export const User = mongoose.models.User || mongoose.model('User', UserSchema);

// ============================================
// ACCOUNT SCHEMA (OAuth)
// ============================================

const AccountSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, required: true },
  provider: { type: String, required: true },
  providerAccountId: { type: String, required: true },
  refresh_token: { type: String },
  access_token: { type: String },
  expires_at: { type: Number },
  token_type: { type: String },
  scope: { type: String },
  id_token: { type: String },
  session_state: { type: String },
});

AccountSchema.index({ provider: 1, providerAccountId: 1 }, { unique: true });

export const Account = mongoose.models.Account || mongoose.model('Account', AccountSchema);

// ============================================
// SESSION SCHEMA
// ============================================

const SessionSchema = new Schema({
  sessionToken: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  expires: { type: Date, required: true },
});

export const Session = mongoose.models.Session || mongoose.model('Session', SessionSchema);

// ============================================
// VERIFICATION TOKEN SCHEMA
// ============================================

const VerificationTokenSchema = new Schema({
  identifier: { type: String, required: true },
  token: { type: String, required: true, unique: true },
  expires: { type: Date, required: true },
});

VerificationTokenSchema.index({ identifier: 1, token: 1 }, { unique: true });

export const VerificationToken = mongoose.models.VerificationToken || mongoose.model('VerificationToken', VerificationTokenSchema);

// ============================================
// ADDRESS SCHEMA
// ============================================

const AddressSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  line1: { type: String, required: true },
  line2: { type: String },
  city: { type: String, required: true },
  district: { type: String, required: true },
  postalCode: { type: String, required: true },
  country: { type: String, default: 'TR' },
  isDefault: { type: Boolean, default: false },
}, { timestamps: true });

export const Address = mongoose.models.Address || mongoose.model('Address', AddressSchema);

// ============================================
// CATALOG
// ============================================

const CategorySchema = new Schema({
  parentId: { type: Schema.Types.ObjectId, ref: 'Category' },
  slug: { type: String, required: true, unique: true, index: true },
  nameEn: { type: String, required: true },
  nameTr: { type: String, required: true },
  descEn: { type: String },
  descTr: { type: String },
  image: { type: String },
  position: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

CategorySchema.index({ parentId: 1 });
CategorySchema.index({ isActive: 1, position: 1 });

export const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);

// ============================================
// JEWELRY TYPE SCHEMA
// ============================================

const JewelryTypeSchema = new Schema({
  slug: { type: String, required: true, unique: true, index: true },
  nameEn: { type: String, required: true },
  nameTr: { type: String, required: true },
  descEn: { type: String },
  descTr: { type: String },
  icon: { type: String },
  slots: { type: Schema.Types.Mixed }, // Array of slot configurations
  requiredSlots: { type: Schema.Types.Mixed }, // Required slots for completion
  position: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

JewelryTypeSchema.index({ isActive: 1, position: 1 });

export const JewelryType = mongoose.models.JewelryType || mongoose.model('JewelryType', JewelryTypeSchema);

// ============================================
// MATERIAL SCHEMA
// ============================================

const MaterialSchema = new Schema({
  code: { type: String, required: true, unique: true, index: true },
  nameEn: { type: String, required: true },
  nameTr: { type: String, required: true },
  priceMultiplier: { type: Schema.Types.Decimal128, default: 1.0 },
  color: { type: String }, // Hex color for UI
  isActive: { type: Boolean, default: true, index: true },
}, { timestamps: true });

export const Material = mongoose.models.Material || mongoose.model('Material', MaterialSchema);

// ============================================
// PRODUCT SCHEMA
// ============================================

const ProductSchema = new Schema({
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
  jewelryTypeId: { type: Schema.Types.ObjectId, ref: 'JewelryType', index: true },
  sku: { type: String, required: true, unique: true, index: true },
  slug: { type: String, required: true, unique: true, index: true },
  nameEn: { type: String, required: true },
  nameTr: { type: String, required: true },
  descEn: { type: String },
  descTr: { type: String },
  shortDescEn: { type: String },
  shortDescTr: { type: String },
  basePriceTRY: { type: Schema.Types.Decimal128, required: true },
  slotType: { type: String, enum: Object.values(SlotType), default: 'NONE', index: true },
  tags: [{ type: String }], // Array of tags for filtering/compatibility
  position: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  metaTitleEn: { type: String },
  metaTitleTr: { type: String },
  metaDescEn: { type: String },
  metaDescTr: { type: String },
}, { timestamps: true });

ProductSchema.index({ isActive: 1, isFeatured: 1 });
ProductSchema.index({ tags: 1 });

export const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);

// ============================================
// PRODUCT VARIANT SCHEMA
// ============================================

const ProductVariantSchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
  materialId: { type: Schema.Types.ObjectId, ref: 'Material', index: true },
  sku: { type: String, required: true, unique: true, index: true },
  nameEn: { type: String },
  nameTr: { type: String },
  priceTRY: { type: Schema.Types.Decimal128, required: true },
  compareAtPrice: { type: Schema.Types.Decimal128 },
  costTRY: { type: Schema.Types.Decimal128 },
  stock: { type: Number, default: 0, index: true },
  reservedStock: { type: Number, default: 0 },
  lowStockThreshold: { type: Number, default: 5 },
  weight: { type: Schema.Types.Decimal128 }, // In grams
  dimensions: { type: Schema.Types.Mixed }, // { length, width, height } in mm
  images: [{ type: String }], // Array of image URLs
  isDefault: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true, index: true },
}, { timestamps: true });

export const ProductVariant = mongoose.models.ProductVariant || mongoose.model('ProductVariant', ProductVariantSchema);

// ============================================
// PRODUCT IMAGE SCHEMA
// ============================================

const ProductImageSchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  url: { type: String, required: true },
  alt: { type: String },
  position: { type: Number, default: 0 },
  isPreview: { type: Boolean, default: false }, // Image for builder preview
}, { timestamps: { createdAt: true, updatedAt: false } });

ProductImageSchema.index({ productId: 1, position: 1 });

export const ProductImage = mongoose.models.ProductImage || mongoose.model('ProductImage', ProductImageSchema);

// ============================================
// COMPATIBILITY SYSTEM
// ============================================

const CompatibilityRuleSchema = new Schema({
  name: { type: String, required: true },
  description: { type: String },
  ruleType: { type: String, enum: Object.values(RuleType), required: true },
  priority: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  
  sourceType: { type: String, enum: ['PRODUCT', 'CATEGORY', 'TAG', 'MATERIAL', 'SLOT'], required: true },
  sourceId: { type: String, required: true }, // ID of product/category/tag
  targetType: { type: String, enum: ['PRODUCT', 'CATEGORY', 'TAG', 'MATERIAL', 'SLOT'], required: true },
  targetId: { type: String, required: true },

  messageEn: { type: String }, // User-facing message
  messageTr: { type: String },
}, { timestamps: true });

CompatibilityRuleSchema.index({ isActive: 1, priority: 1 });
CompatibilityRuleSchema.index({ sourceType: 1, sourceId: 1 });
CompatibilityRuleSchema.index({ targetType: 1, targetId: 1 });

export const CompatibilityRule = mongoose.models.CompatibilityRule || mongoose.model('CompatibilityRule', CompatibilityRuleSchema);

// ============================================
// CART SCHEMA
// ============================================

const CartItemSubSchema = new Schema({
  variantId: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true },
  quantity: { type: Number, default: 1 },
  isBundle: { type: Boolean, default: false },
  bundleData: { type: Schema.Types.Mixed }, // { parts: [], previewImage: string }
  addedAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, { _id: true });

const CartSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', unique: true, sparse: true },
  sessionId: { type: String, unique: true, sparse: true, index: true },
  couponId: { type: Schema.Types.ObjectId, ref: 'Coupon' },
  expiresAt: { type: Date, required: true, index: true },
  items: [CartItemSubSchema],
}, { timestamps: true });

export const Cart = mongoose.models.Cart || mongoose.model('Cart', CartSchema);

// ============================================
// WISHLIST SCHEMA
// ============================================

const WishlistSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  variantId: { type: Schema.Types.ObjectId, ref: 'ProductVariant' },
  addedAt: { type: Date, default: Date.now },
});

WishlistSchema.index({ userId: 1, productId: 1, variantId: 1 }, { unique: true });

export const Wishlist = mongoose.models.Wishlist || mongoose.model('Wishlist', WishlistSchema);

// ============================================
// ORDERS
// ============================================

const OrderItemSubSchema = new Schema({
  variantId: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true },
  productName: { type: String, required: true },
  variantName: { type: String },
  quantity: { type: Number, required: true },
  unitPrice: { type: Schema.Types.Decimal128, required: true },
  totalPrice: { type: Schema.Types.Decimal128, required: true },
  isBundle: { type: Boolean, default: false },
  bundleData: { type: Schema.Types.Mixed }, // Snapshot of bundle configuration
}, { timestamps: { createdAt: true, updatedAt: false } });

const OrderHistorySubSchema = new Schema({
  status: { type: String, enum: Object.values(OrderStatus), required: true },
  note: { type: String },
  metadata: { type: Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' }, // Admin who made change
});

const OrderSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  orderNumber: { type: String, required: true, unique: true, index: true },
  status: { type: String, enum: Object.values(OrderStatus), default: 'PENDING', index: true },
  
  // Pricing (in TRY)
  subtotalTRY: { type: Schema.Types.Decimal128, required: true },
  shippingTRY: { type: Schema.Types.Decimal128, required: true },
  taxTRY: { type: Schema.Types.Decimal128, default: 0 },
  discountTRY: { type: Schema.Types.Decimal128, default: 0 },
  totalTRY: { type: Schema.Types.Decimal128, required: true },
  
  // Addresses (stored as embedded documents)
  shippingAddress: { type: Schema.Types.Mixed, required: true },
  billingAddress: { type: Schema.Types.Mixed },
  
  // Additional info
  couponCode: { type: String },
  notes: { type: String },
  giftMessage: { type: String },
  
  // Payment info
  paymentMethod: { type: String },
  albarakaPaymentId: { type: String },
  albarakaToken: { type: String },
  
  // Timestamps
  paidAt: { type: Date },
  shippedAt: { type: Date },
  deliveredAt: { type: Date },
  cancelledAt: { type: Date },
  
  // Embedded documents
  items: [OrderItemSubSchema],
  history: [OrderHistorySubSchema],
}, { timestamps: true });

OrderSchema.index({ createdAt: -1 });

export const Order = mongoose.models.Order || mongoose.model('Order', OrderSchema);

// ============================================
// PAYMENT SCHEMA
// ============================================

const PaymentSchema = new Schema({
  orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  provider: { type: String, required: true }, // albaraka
  externalId: { type: String, index: true },
  status: { type: String, enum: Object.values(PaymentStatus), default: 'PENDING' },
  amount: { type: Schema.Types.Decimal128, required: true },
  currency: { type: String, default: 'TRY' },
  metadata: { type: Schema.Types.Mixed },
  failureReason: { type: String },
}, { timestamps: true });

export const Payment = mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);

// ============================================
// SHIPMENT SCHEMA
// ============================================

const ShipmentSchema = new Schema({
  orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  carrier: { type: String, required: true }, // DHL
  trackingNumber: { type: String, index: true },
  trackingUrl: { type: String },
  status: { type: String, enum: Object.values(ShipmentStatus), default: 'PREPARING' },
  estimatedDelivery: { type: Date },
  shippedAt: { type: Date },
  deliveredAt: { type: Date },
}, { timestamps: true });

export const Shipment = mongoose.models.Shipment || mongoose.model('Shipment', ShipmentSchema);

// ============================================
// PROMOTIONS
// ============================================

const CouponSchema = new Schema({
  code: { type: String, required: true, unique: true, uppercase: true, index: true },
  type: { type: String, enum: Object.values(CouponType), required: true },
  value: { type: Schema.Types.Decimal128, required: true },
  minimumOrderAmount: { type: Schema.Types.Decimal128 },
  maximumDiscount: { type: Schema.Types.Decimal128 },
  usageLimit: { type: Number },
  usageCount: { type: Number, default: 0 },
  userLimit: { type: Number, default: 1 },
  validFrom: { type: Date, required: true },
  validUntil: { type: Date },
  isActive: { type: Boolean, default: true },
  
  applicableCategories: [{ type: Schema.Types.ObjectId, ref: 'Category' }], // Category IDs
  applicableProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }], // Product IDs
  excludedProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }], // Product IDs
}, { timestamps: true });

CouponSchema.index({ isActive: 1, validFrom: 1, validUntil: 1 });

export const Coupon = mongoose.models.Coupon || mongoose.model('Coupon', CouponSchema);

// ============================================
// REVIEWS
// ============================================

const ReviewSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  rating: { type: Number, required: true, min: 1, max: 5, index: true },
  title: { type: String },
  content: { type: String },
  images: [{ type: String }],
  isVerified: { type: Boolean, default: false }, // Verified purchase
  isApproved: { type: Boolean, default: false },
  approvedAt: { type: Date },
}, { timestamps: true });

ReviewSchema.index({ userId: 1, productId: 1 }, { unique: true });
ReviewSchema.index({ productId: 1, isApproved: 1 });

export const Review = mongoose.models.Review || mongoose.model('Review', ReviewSchema);

// ============================================
// CONTENT & SEO
// ============================================

const PageSchema = new Schema({
  slug: { type: String, required: true, unique: true, index: true },
  titleEn: { type: String, required: true },
  titleTr: { type: String, required: true },
  contentEn: { type: String, required: true },
  contentTr: { type: String, required: true },
  metaDescEn: { type: String },
  metaDescTr: { type: String },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

export const Page = mongoose.models.Page || mongoose.model('Page', PageSchema);

const BannerSchema = new Schema({
  placement: { type: String, required: true }, // homepage-hero, category-top, etc.
  titleEn: { type: String },
  titleTr: { type: String },
  subtitleEn: { type: String },
  subtitleTr: { type: String },
  imageUrl: { type: String, required: true },
  mobileImageUrl: { type: String },
  linkUrl: { type: String },
  position: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  startDate: { type: Date },
  endDate: { type: Date },
}, { timestamps: true });

BannerSchema.index({ placement: 1, isActive: 1 });

export const Banner = mongoose.models.Banner || mongoose.model('Banner', BannerSchema);

// ============================================
// SETTINGS & LOGS
// ============================================

const SettingSchema = new Schema({
  key: { type: String, required: true, unique: true },
  value: { type: Schema.Types.Mixed, required: true },
}, { timestamps: { createdAt: false, updatedAt: true } });

export const Setting = mongoose.models.Setting || mongoose.model('Setting', SettingSchema);

const AuditLogSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  action: { type: String, required: true },
  entity: { type: String, required: true },
  entityId: { type: String },
  oldValue: { type: Schema.Types.Mixed },
  newValue: { type: Schema.Types.Mixed },
  ipAddress: { type: String },
  userAgent: { type: String },
}, { timestamps: { createdAt: true, updatedAt: false } });

AuditLogSchema.index({ entity: 1, entityId: 1 });
AuditLogSchema.index({ createdAt: -1 });

export const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', AuditLogSchema);
```

---

## 🔧 Database Indexes Summary

| Table | Index | Purpose |
|-------|-------|---------|
| User | email | Fast login lookup |
| Product | slug | URL routing |
| Product | slotType | Builder filtering |
| Product | isActive, isFeatured | Homepage queries |
| ProductVariant | stock | Low stock alerts |
| CompatibilityRule | sourceType, sourceId | Rule matching |
| Order | orderNumber | Order lookup |
| Order | status, createdAt | Admin filtering |
| Cart | expiresAt | Cart cleanup job |

---

## 📊 Sample Data Queries (MongoDB)

### Get Compatible Parts for Builder

```typescript
// Get all products for a specific slot that are compatible
// with the currently selected parts

async function getCompatibleParts(selectedProductIds: string[], targetSlot: string) {
  // First, get incompatible products based on rules
  const incompatibleRules = await CompatibilityRule.find({
    isActive: true,
    ruleType: 'INCOMPATIBLE',
    $or: [
      { sourceType: 'PRODUCT', sourceId: { $in: selectedProductIds } },
      { targetType: 'PRODUCT', targetId: { $in: selectedProductIds } },
    ],
  });

  const incompatibleProductIds = incompatibleRules.map((rule) =>
    rule.sourceType === 'PRODUCT' && selectedProductIds.includes(rule.sourceId)
      ? rule.targetId
      : rule.sourceId
  );

  // Get compatible products
  return Product.aggregate([
    {
      $match: {
        slotType: targetSlot,
        isActive: true,
        _id: { $nin: incompatibleProductIds.map(id => new mongoose.Types.ObjectId(id)) },
      },
    },
    {
      $lookup: {
        from: 'productvariants',
        let: { productId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: { $eq: ['$productId', '$$productId'] },
              isActive: true,
              stock: { $gt: 0 },
            },
          },
        ],
        as: 'variants',
      },
    },
    { $match: { 'variants.0': { $exists: true } } },
    { $sort: { position: 1 } },
  ]);
}
```

### Get Order with Full Details

```typescript
// Get a single order with all related data

async function getOrderDetails(orderId: string) {
  return Order.aggregate([
    { $match: { _id: new mongoose.Types.ObjectId(orderId) } },
    {
      $lookup: {
        from: 'users',
        localField: 'userId',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    {
      $lookup: {
        from: 'payments',
        localField: '_id',
        foreignField: 'orderId',
        as: 'payments',
      },
    },
    {
      $lookup: {
        from: 'shipments',
        localField: '_id',
        foreignField: 'orderId',
        as: 'shipments',
      },
    },
    {
      $project: {
        orderNumber: 1,
        status: 1,
        totalTRY: 1,
        items: 1,
        history: 1,
        shippingAddress: 1,
        billingAddress: 1,
        createdAt: 1,
        paidAt: 1,
        shippedAt: 1,
        deliveredAt: 1,
        'user.name': 1,
        'user.email': 1,
        payments: 1,
        shipments: 1,
      },
    },
  ]);
}
```

### Dashboard Statistics

```typescript
// Get dashboard statistics for admin

async function getDashboardStats(startDate: Date, endDate: Date) {
  const [orderStats, productStats, customerStats] = await Promise.all([
    // Order statistics
    Order.aggregate([
      { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: { $toDouble: '$totalTRY' } },
          avgOrderValue: { $avg: { $toDouble: '$totalTRY' } },
        },
      },
    ]),
    // Product statistics
    Product.aggregate([
      { $match: { isActive: true } },
      {
        $lookup: {
          from: 'productvariants',
          localField: '_id',
          foreignField: 'productId',
          as: 'variants',
        },
      },
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          lowStockProducts: {
            $sum: {
              $cond: [
                { $lte: [{ $min: '$variants.stock' }, 5] },
                1,
                0,
              ],
            },
          },
        },
      },
    ]),
    // Customer statistics
    User.aggregate([
      { $match: { role: 'CUSTOMER' } },
      {
        $group: {
          _id: null,
          totalCustomers: { $sum: 1 },
          newCustomers: {
            $sum: {
              $cond: [
                { $gte: ['$createdAt', startDate] },
                1,
                0,
              ],
            },
          },
        },
      },
    ]),
  ]);

  return {
    orders: orderStats[0] || { totalOrders: 0, totalRevenue: 0, avgOrderValue: 0 },
    products: productStats[0] || { totalProducts: 0, lowStockProducts: 0 },
    customers: customerStats[0] || { totalCustomers: 0, newCustomers: 0 },
  };
}
```

---

## 🔄 Migration Strategy (MongoDB)

### Initial Setup

```typescript
// lib/db/seed.ts

import mongoose from 'mongoose';
import { User, Material, Category, JewelryType, Product } from '@/lib/models';

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI!);

  // 1. Create Admin User
  await User.create({
    email: 'admin@zensaksesuar.com',
    passwordHash: await hash('SecurePassword123!'),
    name: 'Admin',
    role: 'SUPER_ADMIN',
  });

  // 2. Create Materials
  const materials = await Material.insertMany([
    { code: 'GOLD_18K', nameEn: '18K Gold', nameTr: '18 Ayar Altın', priceMultiplier: 2.5, color: '#FFD700' },
    { code: 'GOLD_14K', nameEn: '14K Gold', nameTr: '14 Ayar Altın', priceMultiplier: 1.8, color: '#DAA520' },
    { code: 'SILVER_925', nameEn: '925 Sterling Silver', nameTr: '925 Ayar Gümüş', priceMultiplier: 1.0, color: '#C0C0C0' },
    { code: 'ROSE_GOLD', nameEn: 'Rose Gold', nameTr: 'Rose Altın', priceMultiplier: 2.0, color: '#E8B4B8' },
    { code: 'WHITE_GOLD', nameEn: 'White Gold', nameTr: 'Beyaz Altın', priceMultiplier: 2.3, color: '#ECECEC' },
  ]);

  // 3. Create Categories
  const categories = await Category.insertMany([
    { slug: 'necklaces', nameEn: 'Necklaces', nameTr: 'Kolyeler', position: 1 },
    { slug: 'bracelets', nameEn: 'Bracelets', nameTr: 'Bileklikler', position: 2 },
    { slug: 'anklets', nameEn: 'Anklets', nameTr: 'Halhallar', position: 3 },
    { slug: 'chains', nameEn: 'Chains', nameTr: 'Zincirler', position: 4 },
    { slug: 'charms', nameEn: 'Charms', nameTr: 'Uçlar', position: 5 },
  ]);

  // 4. Create Jewelry Types with Slot Configurations
  await JewelryType.insertMany([
    {
      slug: 'classic-necklace',
      nameEn: 'Classic Necklace',
      nameTr: 'Klasik Kolye',
      slots: [
        { type: 'CHAIN', label: { en: 'Chain', tr: 'Zincir' }, min: 1, max: 1, required: true },
        { type: 'PENDANT', label: { en: 'Pendant', tr: 'Uç' }, min: 0, max: 1, required: false },
        { type: 'CHARM', label: { en: 'Charms', tr: 'Süsler' }, min: 0, max: 5, required: false },
      ],
      requiredSlots: ['CHAIN'],
      position: 1,
    },
    {
      slug: 'charm-bracelet',
      nameEn: 'Charm Bracelet',
      nameTr: 'Süslü Bileklik',
      slots: [
        { type: 'CHAIN', label: { en: 'Base', tr: 'Temel' }, min: 1, max: 1, required: true },
        { type: 'CLASP', label: { en: 'Clasp', tr: 'Kilit' }, min: 1, max: 1, required: true },
        { type: 'CHARM', label: { en: 'Charms', tr: 'Süsler' }, min: 1, max: 10, required: true },
      ],
      requiredSlots: ['CHAIN', 'CLASP', 'CHARM'],
      position: 2,
    },
  ]);

  console.log('✅ Database seeded successfully');
  await mongoose.disconnect();
}

seed().catch(console.error);
```

### Running Migrations

```bash
# Seed the database
npm run db:seed

# Create indexes (run once after schema changes)
npm run db:create-indexes
```

### Index Creation Script

```typescript
// lib/db/create-indexes.ts

import mongoose from 'mongoose';
import * as models from '@/lib/models';

async function createIndexes() {
  await mongoose.connect(process.env.MONGODB_URI!);

  // Ensure all indexes are created
  for (const [name, model] of Object.entries(models)) {
    if (model?.createIndexes) {
      await model.createIndexes();
      console.log(`✅ Indexes created for ${name}`);
    }
  }

  console.log('✅ All indexes created');
  await mongoose.disconnect();
}

createIndexes().catch(console.error);
```

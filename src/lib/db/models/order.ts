import mongoose, { Schema, Document, Model } from 'mongoose';

export const OrderStatus = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  PROCESSING: 'PROCESSING',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED',
} as const;

export type OrderStatusValue = (typeof OrderStatus)[keyof typeof OrderStatus];

export const PaymentStatus = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED',
} as const;

export type PaymentStatusValue = (typeof PaymentStatus)[keyof typeof PaymentStatus];

export const ShipmentStatus = {
  PREPARING: 'PREPARING',
  SHIPPED: 'SHIPPED',
  IN_TRANSIT: 'IN_TRANSIT',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  RETURNED: 'RETURNED',
} as const;

export type ShipmentStatusValue = (typeof ShipmentStatus)[keyof typeof ShipmentStatus];

// Embedded address for order
export interface IOrderAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  district: string;
  postalCode: string;
  country: string;
}

// Order Item
export interface IOrderItem extends Document {
  _id: mongoose.Types.ObjectId;
  orderId: mongoose.Types.ObjectId;
  variantId: mongoose.Types.ObjectId;
  productSnapshot: {
    sku: string;
    name: string;
    image?: string;
  };
  quantity: number;
  unitPrice: mongoose.Types.Decimal128;
  totalPrice: mongoose.Types.Decimal128;
  isBundle: boolean;
  bundleData?: object;
}

// Shipment
export interface IShipment extends Document {
  _id: mongoose.Types.ObjectId;
  orderId: mongoose.Types.ObjectId;
  carrier: string;
  trackingNumber?: string;
  trackingUrl?: string;
  status: ShipmentStatusValue;
  estimatedDelivery?: Date;
  shippedAt?: Date;
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Payment
export interface IPayment extends Document {
  _id: mongoose.Types.ObjectId;
  orderId: mongoose.Types.ObjectId;
  provider: string;
  externalId?: string;
  status: PaymentStatusValue;
  amount: mongoose.Types.Decimal128;
  currency: string;
  metadata?: object;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Order
export interface IOrder extends Document {
  _id: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  orderNumber: string;
  status: OrderStatusValue;
  subtotalTRY: mongoose.Types.Decimal128;
  shippingTRY: mongoose.Types.Decimal128;
  taxTRY: mongoose.Types.Decimal128;
  discountTRY: mongoose.Types.Decimal128;
  totalTRY: mongoose.Types.Decimal128;
  shippingAddress: IOrderAddress;
  billingAddress: IOrderAddress;
  notes?: string;
  guestEmail?: string;
  guestPhone?: string;
  couponId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const OrderAddressSchema = new Schema<IOrderAddress>(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    line1: { type: String, required: true },
    line2: { type: String },
    city: { type: String, required: true },
    district: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, default: 'TR' },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    orderNumber: { type: String, required: true, unique: true, index: true },
    status: {
      type: String,
      enum: Object.values(OrderStatus),
      default: 'PENDING',
      index: true,
    },
    subtotalTRY: { type: Schema.Types.Decimal128, required: true },
    shippingTRY: { type: Schema.Types.Decimal128, required: true },
    taxTRY: { type: Schema.Types.Decimal128, required: true },
    discountTRY: { type: Schema.Types.Decimal128, default: 0 },
    totalTRY: { type: Schema.Types.Decimal128, required: true },
    shippingAddress: { type: OrderAddressSchema, required: true },
    billingAddress: { type: OrderAddressSchema, required: true },
    notes: { type: String },
    guestEmail: { type: String },
    guestPhone: { type: String },
    couponId: { type: Schema.Types.ObjectId, ref: 'Coupon' },
  },
  { timestamps: true }
);

const OrderItemSchema = new Schema<IOrderItem>({
  orderId: {
    type: Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
    index: true,
  },
  variantId: {
    type: Schema.Types.ObjectId,
    ref: 'ProductVariant',
    required: true,
  },
  productSnapshot: {
    sku: { type: String, required: true },
    name: { type: String, required: true },
    image: { type: String },
  },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Schema.Types.Decimal128, required: true },
  totalPrice: { type: Schema.Types.Decimal128, required: true },
  isBundle: { type: Boolean, default: false },
  bundleData: { type: Schema.Types.Mixed },
});

const ShipmentSchema = new Schema<IShipment>(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true,
    },
    carrier: { type: String, required: true, default: 'DHL' },
    trackingNumber: { type: String },
    trackingUrl: { type: String },
    status: {
      type: String,
      enum: Object.values(ShipmentStatus),
      default: 'PREPARING',
    },
    estimatedDelivery: { type: Date },
    shippedAt: { type: Date },
    deliveredAt: { type: Date },
  },
  { timestamps: true }
);

const PaymentSchema = new Schema<IPayment>(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      unique: true,
    },
    provider: { type: String, required: true, default: 'albaraka' },
    externalId: { type: String },
    status: {
      type: String,
      enum: Object.values(PaymentStatus),
      default: 'PENDING',
    },
    amount: { type: Schema.Types.Decimal128, required: true },
    currency: { type: String, default: 'TRY' },
    metadata: { type: Schema.Types.Mixed },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

export const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);

export const OrderItem: Model<IOrderItem> =
  mongoose.models.OrderItem ||
  mongoose.model<IOrderItem>('OrderItem', OrderItemSchema);

export const Shipment: Model<IShipment> =
  mongoose.models.Shipment || mongoose.model<IShipment>('Shipment', ShipmentSchema);

export const Payment: Model<IPayment> =
  mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);

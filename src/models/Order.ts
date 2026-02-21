import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IOrderItem {
    product: mongoose.Types.ObjectId;
    variantSku: string;
    quantity: number;
    unitPrice: number;
}

export interface IOrder extends Document {
    user: mongoose.Types.ObjectId;
    items: IOrderItem[];
    subtotal: number;
    discount: number;
    shippingCost: number;
    total: number;
    shippingAddress: {
        title: string;
        street: string;
        city: string;
        state: string;
        zip: string;
        country: string;
        phone: string;
    };
    status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
    paymentId?: string;
    dhlTrackingNumber?: string;
    promoCode?: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const OrderItemSchema = new Schema(
    {
        product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        variantSku: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        unitPrice: { type: Number, required: true },
    },
    { _id: false }
);

const OrderSchema: Schema = new Schema(
    {
        user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        items: { type: [OrderItemSchema], required: true },
        subtotal: { type: Number, required: true },
        discount: { type: Number, default: 0 },
        shippingCost: { type: Number, required: true },
        total: { type: Number, required: true },
        shippingAddress: {
            title: { type: String, required: true },
            street: { type: String, required: true },
            city: { type: String, required: true },
            state: { type: String, required: true },
            zip: { type: String, required: true },
            country: { type: String, required: true },
            phone: { type: String, required: true },
        },
        status: {
            type: String,
            enum: ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'],
            default: 'pending',
        },
        paymentId: { type: String },
        dhlTrackingNumber: { type: String },
        promoCode: { type: Schema.Types.ObjectId, ref: 'Promotion' },
    },
    { timestamps: true }
);

export const Order: Model<IOrder> = mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);

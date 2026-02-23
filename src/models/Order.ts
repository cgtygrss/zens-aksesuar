import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IOrderItem {
    product: mongoose.Types.ObjectId;
    name: string;
    price: number;
    quantity: number;
    image: string;
}

export interface IOrder extends Document {
    orderNumber: string;
    user?: mongoose.Types.ObjectId;
    items: IOrderItem[];
    customer: {
        name: string;
        email: string;
        phone: string;
        address: {
            addressLine: string;
            city: string;
            postalCode: string;
            country: string;
        };
    };
    status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
    payment: {
        method: string;
        transactionId?: string;
        authCode?: string;
        status: 'pending' | 'completed' | 'failed';
    };
    shipping: {
        method: string;
        trackingNumber?: string;
        trackingUrl?: string;
        cost: number;
    };
    subtotal: number;
    shippingCost: number;
    totalAmount: number;
    currency: string;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
    {
        orderNumber: { type: String, required: true, unique: true },
        user: { type: Schema.Types.ObjectId, ref: 'User' },
        items: [
            {
                product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
                name: { type: String, required: true },
                price: { type: Number, required: true },
                quantity: { type: Number, required: true, min: 1 },
                image: { type: String, default: '' },
            },
        ],
        customer: {
            name: { type: String, required: true },
            email: { type: String, required: true },
            phone: { type: String, required: true },
            address: {
                addressLine: { type: String, required: true },
                city: { type: String, required: true },
                postalCode: { type: String, required: true },
                country: { type: String, default: 'TR' },
            },
        },
        status: {
            type: String,
            enum: ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'],
            default: 'pending',
        },
        payment: {
            method: { type: String, default: 'albaraka' },
            transactionId: { type: String },
            authCode: { type: String },
            status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
        },
        shipping: {
            method: { type: String, default: 'DHL Express' },
            trackingNumber: { type: String },
            trackingUrl: { type: String },
            cost: { type: Number, default: 0 },
        },
        subtotal: { type: Number, required: true },
        shippingCost: { type: Number, default: 0 },
        totalAmount: { type: Number, required: true },
        currency: { type: String, default: 'TRY' },
        notes: { type: String },
    },
    { timestamps: true }
);

const Order: Model<IOrder> = mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);
export default Order;

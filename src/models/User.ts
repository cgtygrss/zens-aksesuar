import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
    name: string;
    email: string;
    passwordHash: string;
    role: 'customer' | 'admin';
    addresses: {
        title: string;
        street: string;
        city: string;
        state: string;
        zip: string;
        country: string;
        phone: string;
    }[];
    wishlist: mongoose.Types.ObjectId[];
    preferredLanguage: 'tr' | 'en' | 'fr' | 'ar' | 'de' | 'es' | 'ru' | 'zh';
    createdAt: Date;
    updatedAt: Date;
}

const AddressSchema = new Schema({
    title: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zip: { type: String, required: true },
    country: { type: String, required: true },
    phone: { type: String, required: true },
});

const UserSchema: Schema = new Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        passwordHash: { type: String, required: true },
        role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
        addresses: [AddressSchema],
        wishlist: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
        preferredLanguage: {
            type: String,
            enum: ['tr', 'en', 'fr', 'ar', 'de', 'es', 'ru', 'zh'],
            default: 'tr',
        },
    },
    { timestamps: true }
);

export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

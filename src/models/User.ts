import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
    name: string;
    email: string;
    passwordHash: string;
    role: 'user' | 'admin';
    phone?: string;
    addresses: {
        label: string;
        addressLine: string;
        city: string;
        postalCode: string;
        country: string;
    }[];
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true, lowercase: true },
        passwordHash: { type: String, required: true },
        role: { type: String, enum: ['user', 'admin'], default: 'user' },
        phone: { type: String },
        addresses: [
            {
                label: { type: String, default: 'Home' },
                addressLine: { type: String },
                city: { type: String },
                postalCode: { type: String },
                country: { type: String, default: 'TR' },
            },
        ],
    },
    { timestamps: true }
);

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
export default User;

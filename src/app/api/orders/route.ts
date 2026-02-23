import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import { sendOrderConfirmation } from '@/lib/resend';
import { auth } from '@/lib/auth';

export async function GET(request: NextRequest) {
    try {
        await dbConnect();
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        const email = (session.user as { email: string }).email;
        const orders = await Order.find({ 'customer.email': email })
            .sort({ createdAt: -1 })
            .lean();
        return NextResponse.json(orders);
    } catch (error) {
        console.error('Fetch orders error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        await dbConnect();

        // Attach authenticated user if available
        const session = await auth();
        const body = await request.json();

        const orderNumber = `ZA-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

        const orderData: Record<string, unknown> = {
            ...body,
            orderNumber,
            status: 'pending',
            payment: { method: 'albaraka', status: 'pending' },
        };

        // Link order to user account if logged in
        if (session?.user) {
            const userId = (session.user as { id: string }).id;
            if (userId) orderData.user = userId;
        }

        const order = await Order.create(orderData);

        // Send confirmation email (non-blocking)
        try {
            await sendOrderConfirmation({
                customerName: body.customer.name,
                customerEmail: body.customer.email,
                orderId: orderNumber,
                items: body.items.map((item: { name: string; quantity: number; price: number }) => ({
                    name: item.name,
                    quantity: item.quantity,
                    price: item.price,
                })),
                totalAmount: body.totalAmount,
                currency: 'TRY',
            });
        } catch (emailError) {
            console.error('Email sending failed:', emailError);
        }

        return NextResponse.json({ order, orderNumber }, { status: 201 });
    } catch (error) {
        console.error('Order creation error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

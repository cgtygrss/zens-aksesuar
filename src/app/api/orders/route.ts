import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import { sendOrderConfirmation } from '@/lib/resend';

export async function POST(request: NextRequest) {
    try {
        await dbConnect();
        const body = await request.json();

        const orderNumber = `ZA-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

        const order = await Order.create({
            ...body,
            orderNumber,
            status: 'pending',
            payment: { method: 'albaraka', status: 'pending' },
        });

        // Send confirmation email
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

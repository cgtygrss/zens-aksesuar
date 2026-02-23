import { NextRequest, NextResponse } from 'next/server';
import { verify3DCallback } from '@/lib/albaraka';
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';

export async function POST(request: NextRequest) {
    try {
        await dbConnect();

        const formData = await request.formData();
        const callbackData: Record<string, string> = {};
        formData.forEach((value, key) => {
            callbackData[key] = value.toString();
        });

        const result = await verify3DCallback(callbackData);
        const orderId = result.orderId;

        if (result.success) {
            await Order.findOneAndUpdate(
                { orderNumber: orderId },
                {
                    status: 'paid',
                    'payment.status': 'completed',
                    'payment.transactionId': result.transactionId,
                    'payment.authCode': result.authCode,
                }
            );

            const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
            return NextResponse.redirect(`${appUrl}/tr/payment/result?status=success&order=${orderId}`);
        } else {
            await Order.findOneAndUpdate(
                { orderNumber: orderId },
                {
                    status: 'cancelled',
                    'payment.status': 'failed',
                }
            );

            const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
            return NextResponse.redirect(
                `${appUrl}/tr/payment/result?status=failed&order=${orderId}&error=${encodeURIComponent(result.errorMessage || '')}`
            );
        }
    } catch (error) {
        console.error('Payment callback error:', error);
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        return NextResponse.redirect(`${appUrl}/tr/payment/result?status=failed&error=unexpected`);
    }
}

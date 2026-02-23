import { NextRequest, NextResponse } from 'next/server';
import { initiate3DPayment } from '@/lib/albaraka';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        const callbackUrl = `${appUrl}/api/payment/callback`;

        const result = initiate3DPayment({
            orderId: body.orderId,
            amount: body.amount,
            cardNumber: body.cardNumber,
            cardExpiry: body.cardExpiry,
            cardCvv: body.cardCvv,
            cardHolderName: body.cardHolderName,
            customerIp: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1',
            callbackUrl,
            installment: body.installment,
        });

        return NextResponse.json(result);
    } catch (error) {
        console.error('Payment initiation error:', error);
        return NextResponse.json({ error: 'Payment initiation failed' }, { status: 500 });
    }
}

import { NextRequest, NextResponse } from 'next/server';
import { getShippingRates } from '@/lib/dhl';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const rates = await getShippingRates({
            origin: {
                countryCode: 'TR',
                postalCode: '34000',
                cityName: 'Istanbul',
            },
            destination: {
                countryCode: body.countryCode || 'TR',
                postalCode: body.postalCode || '34000',
                cityName: body.city || 'Istanbul',
            },
            packages: [
                {
                    weight: body.weight || 0.5,
                    length: body.length || 20,
                    width: body.width || 15,
                    height: body.height || 5,
                },
            ],
        });

        return NextResponse.json(rates);
    } catch (error) {
        console.error('Shipping API error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

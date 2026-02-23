import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import { auth } from '@/lib/auth';

async function isAdmin() {
    const session = await auth();
    return session?.user && (session.user as { role: string }).role === 'admin';
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    if (!(await isAdmin())) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await dbConnect();
        const { id } = await params;
        const body = await request.json();
        const order = await Order.findByIdAndUpdate(id, body, { new: true });
        if (!order) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }
        return NextResponse.json(order);
    } catch (error) {
        console.error('Admin update order error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

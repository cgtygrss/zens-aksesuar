import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import Product from '@/models/Product';
import User from '@/models/User';
import { auth } from '@/lib/auth';

async function isAdmin() {
    const session = await auth();
    return session?.user && (session.user as { role: string }).role === 'admin';
}

export async function GET() {
    if (!(await isAdmin())) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await dbConnect();

        const [
            totalOrders,
            totalRevenue,
            totalProducts,
            totalCustomers,
            recentOrders,
            ordersByStatus,
        ] = await Promise.all([
            Order.countDocuments(),
            Order.aggregate([
                { $match: { 'payment.status': 'completed' } },
                { $group: { _id: null, total: { $sum: '$totalAmount' } } },
            ]),
            Product.countDocuments({ isActive: true }),
            User.countDocuments({ role: 'user' }),
            Order.find().sort({ createdAt: -1 }).limit(10).lean(),
            Order.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ]),
        ]);

        return NextResponse.json({
            totalOrders,
            totalRevenue: totalRevenue[0]?.total || 0,
            totalProducts,
            totalCustomers,
            recentOrders,
            ordersByStatus: Object.fromEntries(
                ordersByStatus.map((s: { _id: string; count: number }) => [s._id, s.count])
            ),
        });
    } catch (error) {
        console.error('Admin dashboard error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

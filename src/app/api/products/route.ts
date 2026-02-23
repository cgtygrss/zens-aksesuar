import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';

export async function GET(request: NextRequest) {
    try {
        await dbConnect();
        const { searchParams } = new URL(request.url);
        const category = searchParams.get('category');
        const search = searchParams.get('search');
        const sort = searchParams.get('sort') || 'createdAt';
        const order = searchParams.get('order') || 'desc';
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '12');
        const featured = searchParams.get('featured');

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const query: any = { isActive: true };

        if (category) {
            query.category = category;
        }

        if (featured === 'true') {
            query.featured = true;
        }

        if (search) {
            query.$or = [
                { 'name.tr': { $regex: search, $options: 'i' } },
                { 'name.en': { $regex: search, $options: 'i' } },
            ];
        }

        const sortObj: Record<string, 1 | -1> = {};
        if (sort === 'price') {
            sortObj.price = order === 'asc' ? 1 : -1;
        } else if (sort === 'name') {
            sortObj['name.en'] = order === 'asc' ? 1 : -1;
        } else {
            sortObj.createdAt = -1;
        }

        const skip = (page - 1) * limit;
        const [products, total] = await Promise.all([
            Product.find(query).populate('category').sort(sortObj).skip(skip).limit(limit).lean(),
            Product.countDocuments(query),
        ]);

        return NextResponse.json({
            products,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Products API error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

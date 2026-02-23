import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';
import { auth } from '@/lib/auth';

async function isAdmin() {
    const session = await auth();
    return session?.user && (session.user as { role: string }).role === 'admin';
}

export async function POST(request: NextRequest) {
    if (!(await isAdmin())) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await dbConnect();
        const body = await request.json();
        const product = await Product.create(body);
        return NextResponse.json(product, { status: 201 });
    } catch (error) {
        console.error('Admin create product error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function GET() {
    if (!(await isAdmin())) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await dbConnect();
        const products = await Product.find({}).populate('category').sort({ createdAt: -1 }).lean();
        return NextResponse.json(products);
    } catch (error) {
        console.error('Admin list products error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Category from '@/models/Category';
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
        const category = await Category.create(body);
        return NextResponse.json(category, { status: 201 });
    } catch (error) {
        console.error('Admin create category error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

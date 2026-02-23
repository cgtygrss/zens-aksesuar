import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Category from '@/models/Category';
import Product from '@/models/Product';
import User from '@/models/User';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
    // Only allow in development
    if (process.env.NODE_ENV === 'production') {
        return NextResponse.json({ error: 'Not available in production' }, { status: 403 });
    }

    try {
        await dbConnect();

        const { searchParams } = new URL(request.url);
        const reset = searchParams.get('reset') === 'true';

        if (reset) {
            await Promise.all([
                Category.deleteMany({}),
                Product.deleteMany({}),
            ]);
        }

        // Seed categories
        const categories = await Category.insertMany([
            {
                name: { tr: 'Kayışlar', en: 'Straps' },
                slug: 'straps',
                description: { tr: 'Deri ve kumaş kayışlar', en: 'Leather and fabric straps' },
                image: '/images/categories/straps.jpg',
                sortOrder: 1,
            },
            {
                name: { tr: 'Zincirler', en: 'Chains' },
                slug: 'chains',
                description: { tr: 'Altın ve gümüş zincirler', en: 'Gold and silver chains' },
                image: '/images/categories/chains.jpg',
                sortOrder: 2,
            },
            {
                name: { tr: 'Charmlar', en: 'Charms' },
                slug: 'charms',
                description: { tr: 'Dekoratif charmlar', en: 'Decorative charms' },
                image: '/images/categories/charms.jpg',
                sortOrder: 3,
            },
            {
                name: { tr: 'Kilitler', en: 'Clasps' },
                slug: 'clasps',
                description: { tr: 'Takı kilitleri ve bağlantıları', en: 'Jewelry clasps and connectors' },
                image: '/images/categories/clasps.jpg',
                sortOrder: 4,
            },
            {
                name: { tr: 'Boncuklar', en: 'Beads' },
                slug: 'beads',
                description: { tr: 'Cam ve kristal boncuklar', en: 'Glass and crystal beads' },
                image: '/images/categories/beads.jpg',
                sortOrder: 5,
            },
            {
                name: { tr: 'Pandantifler', en: 'Pendants' },
                slug: 'pendants',
                description: { tr: 'Kolye uçları ve pandantifler', en: 'Necklace pendants' },
                image: '/images/categories/pendants.jpg',
                sortOrder: 6,
            },
        ]);

        // Seed products
        const products = await Product.insertMany([
            {
                name: { tr: 'Premium Deri Kayış - Siyah', en: 'Premium Leather Strap - Black' },
                description: { tr: 'Yüksek kaliteli İtalyan derisi ile üretilmiş, siyah deri saat kayışı. 20mm genişlik.', en: 'High-quality Italian leather watch strap in black. 20mm width.' },
                price: 299.99,
                images: ['/images/products/strap-black-1.jpg'],
                category: categories[0]._id,
                stock: 50,
                sku: 'STR-BLK-001',
                featured: true,
                weight: 25,
            },
            {
                name: { tr: 'Premium Deri Kayış - Kahverengi', en: 'Premium Leather Strap - Brown' },
                description: { tr: 'Yüksek kaliteli İtalyan derisi ile üretilmiş, kahverengi deri saat kayışı. 20mm genişlik.', en: 'High-quality Italian leather watch strap in brown. 20mm width.' },
                price: 299.99,
                images: ['/images/products/strap-brown-1.jpg'],
                category: categories[0]._id,
                stock: 45,
                sku: 'STR-BRN-001',
                featured: true,
                weight: 25,
            },
            {
                name: { tr: 'Altın Kaplama Zincir - İnce', en: 'Gold Plated Chain - Thin' },
                description: { tr: '18K altın kaplama ince zincir. 45cm uzunluk, 1.5mm kalınlık.', en: '18K gold plated thin chain. 45cm length, 1.5mm thickness.' },
                price: 449.99,
                images: ['/images/products/chain-gold-thin-1.jpg'],
                category: categories[1]._id,
                stock: 30,
                sku: 'CHN-GLD-001',
                featured: true,
                weight: 10,
            },
            {
                name: { tr: 'Gümüş Zincir - Kalın', en: 'Silver Chain - Thick' },
                description: { tr: '925 ayar gümüş kalın zincir. 50cm uzunluk, 3mm kalınlık.', en: '925 sterling silver thick chain. 50cm length, 3mm thickness.' },
                price: 599.99,
                images: ['/images/products/chain-silver-thick-1.jpg'],
                category: categories[1]._id,
                stock: 25,
                sku: 'CHN-SLV-001',
                featured: true,
                weight: 20,
            },
            {
                name: { tr: 'Yıldız Charm - Altın', en: 'Star Charm - Gold' },
                description: { tr: '18K altın kaplama yıldız charm. Bileklik ve kolyelere uygun.', en: '18K gold plated star charm. Suitable for bracelets and necklaces.' },
                price: 149.99,
                images: ['/images/products/charm-star-gold-1.jpg'],
                category: categories[2]._id,
                stock: 100,
                sku: 'CHR-STR-001',
                featured: true,
                weight: 5,
            },
            {
                name: { tr: 'Ay Charm - Gümüş', en: 'Moon Charm - Silver' },
                description: { tr: '925 ayar gümüş ay charm. Zarif ve minimal tasarım.', en: '925 sterling silver moon charm. Elegant and minimal design.' },
                price: 179.99,
                images: ['/images/products/charm-moon-silver-1.jpg'],
                category: categories[2]._id,
                stock: 80,
                sku: 'CHR-MN-001',
                weight: 5,
            },
            {
                name: { tr: 'Lobster Kilit - Altın', en: 'Lobster Clasp - Gold' },
                description: { tr: '18K altın kaplama lobster kilit seti. 10 adet.', en: '18K gold plated lobster clasp set. 10 pieces.' },
                price: 89.99,
                images: ['/images/products/clasp-lobster-gold-1.jpg'],
                category: categories[3]._id,
                stock: 200,
                sku: 'CLS-LBR-001',
                weight: 8,
            },
            {
                name: { tr: 'Kristal Boncuk Seti', en: 'Crystal Bead Set' },
                description: { tr: 'Çeşitli renklerde kristal boncuk seti. 50 adet.', en: 'Crystal bead set in various colors. 50 pieces.' },
                price: 199.99,
                images: ['/images/products/beads-crystal-1.jpg'],
                category: categories[4]._id,
                stock: 60,
                sku: 'BDS-CRS-001',
                weight: 30,
            },
            {
                name: { tr: 'Damla Pandantif - Rose Gold', en: 'Teardrop Pendant - Rose Gold' },
                description: { tr: 'Rose gold kaplama damla şeklinde pandantif. Zarif ve şık.', en: 'Rose gold plated teardrop pendant. Elegant and stylish.' },
                price: 249.99,
                images: ['/images/products/pendant-teardrop-1.jpg'],
                category: categories[5]._id,
                stock: 40,
                sku: 'PND-TDR-001',
                featured: true,
                weight: 8,
            },
        ]);

        // Seed admin user
        const adminExists = await User.findOne({ email: 'admin@zensaksesuar.com' });
        if (!adminExists) {
            const passwordHash = await bcrypt.hash('admin123', 12);
            await User.create({
                name: 'Admin',
                email: 'admin@zensaksesuar.com',
                passwordHash,
                role: 'admin',
            });
        }

        return NextResponse.json({
            message: 'Database seeded successfully',
            categories: categories.length,
            products: products.length,
            adminEmail: 'admin@zensaksesuar.com',
        });
    } catch (error) {
        console.error('Seed error:', error);
        return NextResponse.json({ error: 'Seeding failed' }, { status: 500 });
    }
}

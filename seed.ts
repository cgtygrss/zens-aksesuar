import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import { Product } from './src/models/Product';
import dbConnect from './src/lib/mongoose';

dotenv.config({ path: '.env.local' });

const seedProducts = async () => {
    try {
        await dbConnect();
        console.log('Connected to MongoDB');

        // Clear existing
        await Product.deleteMany({});
        console.log('Cleared existing products');

        const sampleProduct = new Product({
            name: {
                tr: 'Klasik Altın Zincir',
                en: 'Classic Gold Chain',
                fr: 'Chaîne en Or Classique',
                ar: 'سلسلة ذهبية كلاسيكية',
                de: 'Klassische Goldkette',
                es: 'Cadena de Oro Clásica',
                ru: 'Классическая золотая цепь',
                zh: '经典金链'
            },
            slug: 'classic-gold-chain',
            description: {
                tr: 'DIY projeleriniz için mükemmel, 14 ayar altın kaplama paslanmaz çelik klasik zincir.',
                en: 'Perfect for your DIY projects. 14k gold-plated stainless steel classic chain.',
                fr: 'Parfait pour vos projets de bricolage. Chaîne en acier inoxydable plaqué or 14 carats.',
                ar: 'مثالي لمشاريعك اليدوية. سلسلة من الفولاذ المقاوم للصدأ مطلية بالذهب عيار 14.',
                de: 'Perfekt für Ihre DIY-Projekte. 14k vergoldete Edelstahlkette.',
                es: 'Perfecto para tus proyectos de bricolaje. Cadena clásica de acero inoxidable bañada en oro de 14k.',
                ru: 'Отлично подходит для ваших проектов DIY. Классическая цепочка из нержавеющей стали с позолотой 14 карат.',
                zh: '完美适合您的DIY项目。14k镀金不锈钢经典链条。'
            },
            category: 'chain',
            images: ['/images/chain-1.jpg'],
            basePrice: 150, // TRY
            isActive: true,
            tags: ['chain', 'gold', 'diy'],
            variants: [
                {
                    material: 'steel',
                    color: 'Gold',
                    size: '45cm',
                    sku: 'CHAIN-GLD-45',
                    stock: 100,
                    images: ['/images/chain-1.jpg'],
                    price: 150
                },
                {
                    material: 'steel',
                    color: 'Silver',
                    size: '45cm',
                    sku: 'CHAIN-SLV-45',
                    stock: 50,
                    images: ['/images/chain-2.jpg'],
                    price: 130
                }
            ]
        });

        await sampleProduct.save();
        console.log('Seeded sample product successfully');

        process.exit(0);
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

seedProducts();

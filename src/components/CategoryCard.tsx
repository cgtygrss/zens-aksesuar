'use client';

import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import Link from 'next/link';

interface CategoryCardProps {
    category: {
        _id: string;
        name: { tr: string; en: string };
        slug: string;
        image: string;
    };
}

export default function CategoryCard({ category }: CategoryCardProps) {
    const params = useParams();
    const locale = (params.locale as string) || 'tr';
    const name = category.name?.[locale as 'tr' | 'en'] || category.name?.tr || '';

    return (
        <Link href={`/${locale}/products?category=${category._id}`} className="group block">
            <div className="relative h-48 rounded-2xl overflow-hidden transition-all duration-500" style={{ border: '1px solid var(--color-border)' }}>
                <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, var(--color-bg-tertiary), var(--color-bg-card))' }} />
                {category.image && (
                    <img
                        src={category.image}
                        alt={name}
                        className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-60 group-hover:scale-110 transition-all duration-700"
                    />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <h3 className="text-white text-xl font-bold tracking-wider uppercase group-hover:text-[#d4a574] transition-colors duration-300">
                        {name}
                    </h3>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-[2px] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500" style={{ backgroundColor: 'var(--color-gold)' }} />
            </div>
        </Link>
    );
}

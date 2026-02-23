'use client';

import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ShoppingBag, Eye } from 'lucide-react';
import { useCartStore } from '@/store/cart';

interface ProductCardProps {
    product: {
        _id: string;
        name: { tr: string; en: string };
        price: number;
        images: string[];
        stock: number;
        category?: { name: { tr: string; en: string } };
    };
}

export default function ProductCard({ product }: ProductCardProps) {
    const t = useTranslations('common');
    const params = useParams();
    const locale = (params.locale as string) || 'tr';
    const addItem = useCartStore((s) => s.addItem);

    const name = product.name[locale as 'tr' | 'en'] || product.name.tr;
    const categoryName = product.category?.name?.[locale as 'tr' | 'en'] || '';

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        addItem({
            productId: product._id,
            name,
            price: product.price,
            image: product.images[0] || '',
            stock: product.stock,
        });
    };

    return (
        <Link href={`/${locale}/products/${product._id}`} className="group block">
            <div className="relative bg-[#111] rounded-2xl overflow-hidden border border-white/5 hover:border-[#d4a574]/30 transition-all duration-500 hover:shadow-xl hover:shadow-[#d4a574]/5">
                {/* Image */}
                <div className="aspect-square bg-gradient-to-br from-[#1a1a1a] to-[#111] relative overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center text-[#d4a574]/20 text-6xl font-bold">
                        Z
                    </div>
                    {product.images[0] && (
                        <img
                            src={product.images[0]}
                            alt={name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                    )}
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                    {/* Quick Actions */}
                    <div className="absolute bottom-4 left-4 right-4 flex gap-2 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
                        <button
                            onClick={handleAddToCart}
                            disabled={product.stock === 0}
                            className="flex-1 bg-[#d4a574] hover:bg-[#e8c49a] text-[#0a0a0a] py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <ShoppingBag size={16} />
                            {product.stock === 0 ? t('outOfStock') : t('addToCart')}
                        </button>
                    </div>
                </div>

                {/* Info */}
                <div className="p-5">
                    {categoryName && (
                        <p className="text-[#d4a574]/60 text-xs tracking-widest uppercase mb-1.5">
                            {categoryName}
                        </p>
                    )}
                    <h3 className="text-white/90 font-medium text-sm group-hover:text-[#d4a574] transition-colors duration-300 line-clamp-2 mb-3">
                        {name}
                    </h3>
                    <div className="flex items-center justify-between">
                        <span className="text-[#d4a574] font-bold text-lg">
                            ₺{product.price.toFixed(2)}
                        </span>
                        {product.stock > 0 ? (
                            <span className="text-emerald-400/70 text-xs flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                                {t('inStock')}
                            </span>
                        ) : (
                            <span className="text-red-400/70 text-xs">{t('outOfStock')}</span>
                        )}
                    </div>
                </div>
            </div>
        </Link>
    );
}
